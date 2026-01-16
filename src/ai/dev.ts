'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/smart-event-recommendations.ts';
import '@/ai/flows/chat-flow.ts';
