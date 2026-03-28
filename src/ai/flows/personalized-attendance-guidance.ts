'use server';
/**
 * @fileOverview This file provides a Genkit flow for generating personalized attendance guidance.
 *
 * - getPersonalizedAttendanceGuidance - A function that generates a personalized guidance message based on attendance.
 * - PersonalizedAttendanceGuidanceInput - The input type for the getPersonalizedAttendanceGuidance function.
 * - PersonalizedAttendanceGuidanceOutput - The return type for the getPersonalizedAttendanceGuidance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedAttendanceGuidanceInputSchema = z.object({
  totalClasses: z
    .number()
    .int()
    .min(0)
    .describe('The total number of classes conducted.'),
  attendedClasses: z
    .number()
    .int()
    .min(0)
    .describe('The number of classes the user has attended.'),
});
export type PersonalizedAttendanceGuidanceInput = z.infer<
  typeof PersonalizedAttendanceGuidanceInputSchema
>;

const PersonalizedAttendanceGuidanceOutputSchema = z.object({
  guidanceMessage: z
    .string()
    .describe(
      'A short, engaging guidance message based on the attendance status.'
    ),
  classesToMiss: z.number().int().min(0),
  classesToAttend: z.number().int().min(0),
});
export type PersonalizedAttendanceGuidanceOutput = z.infer<
  typeof PersonalizedAttendanceGuidanceOutputSchema
>;

const PersonalizedAttendanceGuidancePromptInputSchema = z.object({
  attendancePercentage: z
    .string()
    .describe('The calculated attendance percentage, formatted as a string.'),
  isSafe: z
    .boolean()
    .describe('True if attendance is 75% or above, false otherwise.'),
  classesToMiss: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe(
      'Number of classes that can still be missed without falling below 75%, if attendance is safe.'
    ),
  classesToAttend: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe(
      'Number of additional classes that must be attended to reach 75%, if attendance is not safe.'
    ),
});

const personalizedAttendanceGuidancePrompt = ai.definePrompt({
  name: 'personalizedAttendanceGuidancePrompt',
  input: {schema: PersonalizedAttendanceGuidancePromptInputSchema},
  output: {
    schema: z.object({
      guidanceMessage: z
        .string()
        .describe(
          'A short, engaging and personalized guidance message, using emojis where appropriate.'
        ),
    }),
  },
  prompt: `You are an attendance guidance assistant. Your tone is like a friendly, modern coach.
Based on the user's situation, provide a short (1-2 sentences), encouraging, or cautionary message. Use emojis where appropriate.

- If they are safe, congratulate them and mention their flexibility.
- If they are in the warning zone, give them a direct but motivating heads-up.

Situation:
- Attendance: {{{attendancePercentage}}}%
- Status: {{#if isSafe}}Safe ✅{{else}}Warning ⚠️{{/if}}
{{#if isSafe}}
- Flexibility: You can miss up to {{{classesToMiss}}} more classes.
{{else}}
- Goal: You need to attend the next {{{classesToAttend}}} classes to reach the 75% mark.
{{/if}}`,
});

const personalizedAttendanceGuidanceFlow = ai.defineFlow(
  {
    name: 'personalizedAttendanceGuidanceFlow',
    inputSchema: PersonalizedAttendanceGuidanceInputSchema,
    outputSchema: PersonalizedAttendanceGuidanceOutputSchema,
  },
  async (input) => {
    const attendancePercentage =
      input.totalClasses === 0
        ? 0
        : (input.attendedClasses / input.totalClasses) * 100;
    const isSafe = attendancePercentage >= 75;

    let classesToMiss = 0;
    let classesToAttend = 0;

    if (isSafe) {
      const minRequiredForSafe = Math.ceil(0.75 * input.totalClasses);
      // classesToMiss calculates how many classes are *above* the 75% threshold
      classesToMiss = input.attendedClasses - minRequiredForSafe;
      // Ensure classesToMiss is not negative if attendance is exactly 75% or slightly above due to ceiling.
      classesToMiss = Math.max(0, classesToMiss);
    } else {
      const minRequiredFor75 = Math.ceil(0.75 * input.totalClasses);
      // classesToAttend calculates how many more classes are needed to reach 75%
      classesToAttend = minRequiredFor75 - input.attendedClasses;
      // Ensure classesToAttend is not negative in case of unexpected input, though unlikely with isSafe check.
      classesToAttend = Math.max(0, classesToAttend);
    }

    const promptInput = {
      attendancePercentage: attendancePercentage.toFixed(2),
      isSafe,
      classesToMiss,
      classesToAttend,
    };

    const {output} = await personalizedAttendanceGuidancePrompt(promptInput);
    if (!output) {
      throw new Error('Failed to generate guidance message.');
    }

    return {
      guidanceMessage: output.guidanceMessage,
      classesToMiss,
      classesToAttend,
    };
  }
);

export async function getPersonalizedAttendanceGuidance(
  input: PersonalizedAttendanceGuidanceInput
): Promise<PersonalizedAttendanceGuidanceOutput> {
  return personalizedAttendanceGuidanceFlow(input);
}
