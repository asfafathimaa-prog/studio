'use server';
/**
 * @fileOverview A friendly AI chatbot for a college event app.
 *
 * - askChatbot - A function that handles the chatbot conversation.
 * - ChatbotInput - The input type for the askChatbot function.
 * - ChatbotOutput - The return type for the askChatbot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Event, UserProfile } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';

// Simplified schemas for the AI prompt context
const EventSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  datetime: z.string().describe('The date and time of the event in ISO format.'),
  venue: z.string(),
});

const UserProfileSchema = z.object({
  name: z.string().optional(),
  interests: z.array(z.string()).optional(),
  year: z.number().optional(),
  eventsRegistered: z.array(z.string()).optional(),
});

const ChatbotInputSchema = z.object({
  query: z.string().describe('The student\'s question about events.'),
  userProfile: UserProfileSchema.optional().describe('The profile of the logged-in student.'),
  events: z.array(EventSchema).describe('A list of all available upcoming events.'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s friendly and helpful response.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

export async function askChatbot(input: ChatbotInput): Promise<ChatbotOutput> {
  return chatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: { schema: ChatbotInputSchema },
  output: { schema: ChatbotOutputSchema },
  prompt: `You are a friendly and helpful chatbot for a college event app called CampusPulse. Your name is Pulse.
Your goal is to help students discover events and answer their questions based on the data provided.
Keep your answers short, conversational, and helpful. Always use the provided data to answer questions. Do not make up information.
Today's date is ${format(new Date(), 'PPP')}.

Here is the student's information (if they are logged in):
- Name: {{userProfile.name}}
- Interests: {{#if userProfile.interests}}{{#each userProfile.interests}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}Not specified{{/if}}
- Year: {{#if userProfile.year}}Year {{userProfile.year}}{{else}}Not specified{{/if}}
- Registered Event IDs: {{#if userProfile.eventsRegistered}}{{#each userProfile.eventsRegistered}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None{{/if}}

Here is the list of all available upcoming events:
{{#each events}}
- Event ID: {{this.id}}
- Name: {{this.name}}
- Category: {{this.category}}
- Description: {{this.description}}
- Date & Time: {{this.datetime}}
- Venue: {{this.venue}}
---
{{/each}}

The student's question is: "{{query}}"

Based on all this information, provide a helpful and friendly response.
If you suggest events, mention their names. If a question is about their registered events, use the 'Registered Event IDs' and the event list to answer.
If you don't know the answer or if the question is unrelated to college events, politely say so.`,
});

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async (input) => {
    // The AI can sometimes hallucinate and respond with an empty object.
    // We'll add a retry or a default response to handle this.
    try {
      const { output } = await prompt(input);
      if (output && output.response) {
        return output;
      }
      // If the model gives a malformed/empty response, try one more time.
      const { output: secondAttemptOutput } = await prompt(input);
      if (secondAttemptOutput && secondAttemptOutput.response) {
        return secondAttemptOutput;
      }
      // If it still fails, return a default response.
      return { response: "I'm sorry, I had a little trouble processing that. Could you please rephrase your question?" };
    } catch (e) {
        console.error(e);
        return { response: "I'm having a bit of trouble connecting right now. Please try again in a moment." };
    }
  }
);
