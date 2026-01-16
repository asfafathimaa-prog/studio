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

const EventInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
});

const RecommendEventsInputSchema = z.object({
  interests: z.array(z.string()).describe("A list of the user's interests."),
  pastEvents: z
    .array(EventInfoSchema)
    .describe('A list of events the user has attended in the past.'),
  allEvents: z
    .array(EventInfoSchema)
    .describe('A list of all available upcoming events to choose from.'),
});
export type RecommendEventsInput = z.infer<typeof RecommendEventsInputSchema>;

const RecommendEventsOutputSchema = z.object({
  recommendedEvents: z
    .array(z.string())
    .describe('An array of recommended event IDs for the user. Should be 3-5 events.'),
});
export type RecommendEventsOutput = z.infer<typeof RecommendEventsOutputSchema>;

export async function recommendEvents(input: RecommendEventsInput): Promise<RecommendEventsOutput> {
  // Return empty recommendations if there are no interests or no events
  if (input.interests.length === 0 || input.allEvents.length === 0) {
    return { recommendedEvents: [] };
  }
  return recommendEventsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendEventsPrompt',
  input: {schema: RecommendEventsInputSchema},
  output: {schema: RecommendEventsOutputSchema},
  prompt: `You are an AI event recommendation agent for a college app. Your task is to recommend relevant upcoming events to a user based on their profile.

You will be given:
1.  A list of the user's interests.
2.  A list of events the user has attended in the past (for preference analysis).
3.  A list of all available upcoming events.

Your goal is to analyze the user's interests and past event attendance to understand their preferences. From the list of "All Available Upcoming Events", identify and return the IDs of the top 3-5 most relevant events for the user. Do not recommend events the user has already attended.

Return ONLY the event IDs in the output.

---

**User's Interests:**
{{#each interests}}
- {{this}}
{{/each}}

**Past Events Attended (for preference analysis):**
{{#if pastEvents}}
  {{#each pastEvents}}
  - Name: {{this.name}} (Category: {{this.category}}, Tags: {{#each this.tags}}{{this}}{{#unless @last}}, {{/unless}}{{/each}})
  {{/each}}
{{else}}
  User has not attended any past events.
{{/if}}


**All Available Upcoming Events (pick from this list):**
{{#each allEvents}}
- ID: {{this.id}}
  Name: {{this.name}}
  Category: {{this.category}}
  Tags: {{#each this.tags}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}
`,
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
