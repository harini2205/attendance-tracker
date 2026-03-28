'use server';

import { getPersonalizedAttendanceGuidance } from '@/ai/flows/personalized-attendance-guidance';
import { db } from '@/lib/firebase';
import type { AttendanceRecord, CalculationState } from '@/lib/types';
import { addDoc, collection, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const AttendanceSchema = z
  .object({
    totalClasses: z.coerce.number().int().min(1, 'Total classes must be at least 1.'),
    attendedClasses: z.coerce.number().int().min(0, 'Attended classes cannot be negative.'),
  })
  .refine((data) => data.attendedClasses <= data.totalClasses, {
    message: 'Attended classes cannot be more than total classes.',
    path: ['attendedClasses'],
  });

export async function calculateAttendanceAction(
  prevState: CalculationState,
  formData: FormData
): Promise<CalculationState> {
  const validatedFields = AttendanceSchema.safeParse({
    totalClasses: formData.get('totalClasses'),
    attendedClasses: formData.get('attendedClasses'),
  });

  if (!validatedFields.success) {
    return {
      data: null,
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { totalClasses, attendedClasses } = validatedFields.data;

  try {
    const guidanceResult = await getPersonalizedAttendanceGuidance({ totalClasses, attendedClasses });
    const percentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;
    const status = percentage >= 75 ? 'Safe' : 'Warning';

    return {
      data: {
        totalClasses,
        attendedClasses,
        percentage,
        status,
        guidanceMessage: guidanceResult.guidanceMessage,
      },
      errors: null,
    };
  } catch (error) {
    console.error('AI guidance generation failed:', error);
    return {
      data: null,
      errors: { _form: ['Failed to generate AI guidance. Please try again.'] },
    };
  }
}

export async function saveRecordAction(record: Omit<AttendanceRecord, 'id' | 'createdAt'>) {
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
    return { error: 'Firebase is not configured. Cannot save record.' };
  }
  try {
    await addDoc(collection(db, 'records'), {
      ...record,
      createdAt: serverTimestamp(),
    });

    revalidatePath('/');
    return { success: 'Record saved successfully!' };
  } catch (error) {
    console.error('Error saving record:', error);
    return { error: 'Failed to save record.' };
  }
}

export async function getRecords(): Promise<{ records: AttendanceRecord[]; error: string | null }> {
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
    return {
      records: [],
      error: 'Firebase is not configured. Please set up your .env.local file.',
    };
  }
  try {
    const recordsRef = collection(db, 'records');
    const q = query(recordsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const records = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        totalClasses: data.totalClasses,
        attendedClasses: data.attendedClasses,
        percentage: data.percentage,
        status: data.status,
        guidanceMessage: data.guidanceMessage,
        createdAt: data.createdAt.toDate(),
      } as AttendanceRecord;
    });

    return { records, error: null };
  } catch (error: any) {
    console.error('Error fetching records:', error);
    if (error.code === 'failed-precondition' || error.message.includes('permission-denied')) {
      return {
        records: [],
        error:
          'Firestore permission denied. Please check your security rules in the Firebase console.',
      };
    }
    return { records: [], error: 'An unexpected error occurred while fetching records.' };
  }
}
