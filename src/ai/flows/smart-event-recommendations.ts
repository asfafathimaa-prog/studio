'use server';
/**
 * @fileOverview A smart event recommendation AI agent.
 *
 * - recommendEvents - A function that handles the event recommendation process.
 * - RecommendEventsInput - The input type for the recommendEvents function.
 * - RecommendEventsOutput - The return type for the recommendEvents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendEventsInputSchema = z.object({
  interests: z.array(z.string()).describe('A list of the user\'s interests.'),
  pastEvents: z.array(z.string()).describe('A list of the user\'s past events.'),
  allEvents: z.array(z.string()).describe('A list of all available events.'),
});
export type RecommendEventsInput = z.infer<typeof RecommendEventsInputSchema>;

const RecommendEventsOutputSchema = z.object({
  recommendedEvents: z.array(z.string()).describe('A list of recommended events for the user.'),
});
export type RecommendEventsOutput = z.infer<typeof RecommendEventsOutputSchema>;

export async function recommendEvents(input: RecommendEventsInput): Promise<RecommendEventsOutput> {
  return recommendEventsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendEventsPrompt',
  input: {schema: RecommendEventsInputSchema},
  output: {schema: RecommendEventsOutputSchema},
  prompt: `You are an AI event recommendation agent. You will be given a list of the user's interests, a list of the user's past events, and a list of all available events. You will return a list of recommended events for the user based on their interests and past events.

Interests: {{interests}}
Past Events: {{pastEvents}}
All Events: {{allEvents}}`,
});

const recommendEventsFlow = ai.defineFlow(
  {
    name: 'recommendEventsFlow',
    inputSchema: RecommendEventsInputSchema,
    outputSchema: RecommendEventsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
