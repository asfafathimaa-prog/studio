import type { LucideIcon } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';

export type Event = {
  id: string; // Document ID
  name: string;
  category: string;
  description: string;
  datetime: Timestamp;
  venue: string;
  organizer: string;
  tags: string[];
  posterUrl: string;
  collegeId: string;
  collegeName: string;
  createdBy: string;
  createdAt: Timestamp;
  registeredCount: number;
  status: 'published' | 'draft' | 'cancelled';
  registrationInfo: string;
  recommendationType?: 'recommended' | 'popular';
};

export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  department: string;
  year: number;
  interests: string[];
  eventsRegistered: string[]; // array of event IDs
  eventsAttended: string[]; // array of event IDs
  badges: { name: string; icon: LucideIcon }[];
  participationScore: number; // 0 to 100
};

export type UserProfile = {
  uid: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  college?: string;
  department?: string;
  year?: number;
  interests?: string[];
  eventsRegistered?: string[];
  eventsAttended?: string[];
  role?: 'student' | 'Club Execom' | 'admin';
};

export type AppUser = FirebaseUser & {
  profile: UserProfile | null;
};

export type Notification = {
  id: string;
  type: 'reminder' | 'suggestion' | 'update';
  message: string;
  time: string; // e.g., "2 hours ago"
  eventId?: string;
};

export type EventCategory = {
  id: string;
  name: string;
  icon: string;
};

export type UserInterest = {
  id: string;
  name: string;
  icon: LucideIcon;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'bot';
  content: string;
};
