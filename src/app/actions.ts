'use server';

import { getPersonalizedAttendanceGuidance } from '@/ai/flows/personalized-attendance-guidance';
import type { CalculationState } from '@/lib/types';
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
        classesToMiss: guidanceResult.classesToMiss,
        classesToAttend: guidanceResult.classesToAttend,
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
