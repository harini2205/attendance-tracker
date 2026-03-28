'use server';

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
    const percentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;
    const status = percentage >= 75 ? 'Safe' : 'Warning';

    let classesToMiss = 0;
    let classesToAttend = 0;

    if (status === 'Safe') {
      // Calculate how many future classes can be missed while staying at or above 75%
      // A / (T + x) >= 0.75  =>  x <= A/0.75 - T
      classesToMiss = Math.floor(attendedClasses / 0.75 - totalClasses);
    } else {
      // Calculate how many future classes must be attended to reach 75%
      // (A + x) / (T + x) >= 0.75  => x >= (0.75*T - A) / 0.25
      classesToAttend = Math.ceil((0.75 * totalClasses - attendedClasses) / 0.25);
    }
    
    classesToMiss = Math.max(0, classesToMiss);
    classesToAttend = Math.max(0, classesToAttend);

    return {
      data: {
        totalClasses,
        attendedClasses,
        percentage,
        status,
        classesToMiss,
        classesToAttend,
      },
      errors: null,
    };
  } catch (error) {
    console.error('Calculation failed:', error);
    return {
      data: null,
      errors: { _form: ['Failed to calculate attendance. Please try again.'] },
    };
  }
}
