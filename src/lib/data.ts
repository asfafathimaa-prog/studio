import type { User, Notification, EventCategory, UserInterest } from './types';
import {
  Cog,
  Theater,
  BrainCircuit,
  Trophy,
  PartyPopper,
  Code,
  Bot,
  Palette,
  Music,
  Award,
  Star,
  Zap,
  Bell,
  Lightbulb,
  Info,
  HeartHandshake,
  BookOpenCheck,
  Rocket
} from 'lucide-react';
import { PlaceHolderImages, type ImagePlaceholder } from './placeholder-images';
import { Timestamp } from 'firebase/firestore';

const imageMap = PlaceHolderImages.reduce(
  (acc, img) => {
    acc[img.id] = img;
    return acc;
  },
  {} as Record<string, ImagePlaceholder>
);


export const eventCategories: EventCategory[] = [
  { id: 'tech', name: 'Tech', icon: '⚙️' },
  { id: 'cultural', name: 'Cultural', icon: '🎭' },
  { id: 'workshops', name: 'Workshops', icon: '🧠' },
  { id: 'sports', name: 'Sports', icon: '🏏' },
  { id: 'fests', name: 'Fests', icon: '🎉' },
  { id: 'social', name: 'Social Good', icon: '🤝' },
];

export const userInterests: UserInterest[] = [
  { id: 'coding', name: 'Coding', icon: Code },
  { id: 'ai', name: 'AI', icon: Bot },
  { id: 'design', name: 'Design', icon: Palette },
  { id: 'dance', name: 'Dance', icon: Music },
  { id: 'music', name: 'Music', icon: Music },
  { id: 'sports', name: 'Sports', icon: Trophy },
];

// Using static dates to prevent hydration errors.
// These dates are set in the future relative to the time of writing.
// If you are seeing these in the "Completed" tab, update them to a future date.
const getFutureDate = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

export const mockEvents = [
  {
    id: 'mock-1',
    name: 'Android Camp',
    category: 'Workshop',
    description: 'Join us for a hands-on Android development workshop. Learn to build your first app!',
    datetime: Timestamp.fromDate(getFutureDate(5)), 
    venue: 'Room 404, CS Block',
    organizer: 'Google Developer Group',
    tags: ['Android', 'Kotlin', 'Development'],
    posterUrl: imageMap['event-poster-1'].imageUrl,
    collegeId: 'tkmce',
    collegeName: 'TKM College of Engineering',
    createdBy: 'mock-user',
    createdAt: Timestamp.now(),
    registeredCount: 120,
    status: 'published' as const,
    registrationInfo: 'Register on Luma: luma.example.com/gdg-android',
  },
  {
    id: 'mock-2',
    name: 'Blood Donation Camp',
    category: 'Social Good',
    description: 'Donate blood and save lives. A noble cause organized by the National Service Scheme.',
    datetime: Timestamp.fromDate(getFutureDate(10)),
    venue: 'Main Auditorium',
    organizer: 'NSS',
    tags: ['Social Good', 'Health', 'Community'],
    posterUrl: imageMap['event-poster-5'].imageUrl,
    collegeId: 'cet',
    collegeName: 'College of Engineering, Trivandrum',
    createdBy: 'mock-user',
    createdAt: Timestamp.now(),
    registeredCount: 85,
    status: 'published' as const,
    registrationInfo: 'Walk-in registrations available.',
  },
  {
    id: 'mock-3',
    name: 'IEEE Tech Talk: Future of AI',
    category: 'Tech',
    description: 'An expert panel discussion on the latest trends and future of Artificial Intelligence.',
    datetime: Timestamp.fromDate(getFutureDate(12)),
    venue: 'Online - Google Meet',
    organizer: 'IEEE',
    tags: ['AI', 'Machine Learning', 'Tech Talk'],
    posterUrl: imageMap['event-poster-3'].imageUrl,
    collegeId: 'rit',
    collegeName: 'Rajiv Gandhi Institute of Technology, Kottayam',
    createdBy: 'mock-user',
    createdAt: Timestamp.now(),
    registeredCount: 250,
    status: 'published' as const,
    registrationInfo: 'meet.google.com/example',
  },
  {
    id: 'mock-4',
    name: 'Startup Pitch Deck Workshop',
    category: 'Workshop',
    description: 'Learn how to create a compelling pitch deck for your startup idea. Organized by IEDC.',
    datetime: Timestamp.fromDate(getFutureDate(15)),
    venue: 'Innovation Hub',
    organizer: 'IEDC',
    tags: ['Startup', 'Entrepreneurship', 'Pitching'],
    posterUrl: imageMap['event-poster-1'].imageUrl,
    collegeId: 'mec',
    collegeName: 'Model Engineering College, Thrikkakara',
    createdBy: 'mock-user',
    createdAt: Timestamp.now(),
    registeredCount: 60,
    status: 'published' as const,
    registrationInfo: 'Limited seats. Register now!',
  },
];


export const user: User = {
  id: '1',
  name: 'Alex Johnson',
  avatarUrl: imageMap['user-avatar-1'].imageUrl,
  department: 'Computer Science',
  year: 3,
  interests: ['coding', 'ai', 'music'],
  eventsRegistered: ['1', '2'],
  eventsAttended: ['5', '13'],
  badges: [
    { name: 'First Event', icon: Award },
    { name: 'Tech Enthusiast', icon: Zap },
    { name: 'Star Performer', icon: Star },
  ],
  participationScore: 68,
};

export const notifications: Notification[] = [
  {
    id: '1',
    type: 'reminder',
    message: 'InnovateAI Hackathon starts in 2 days. Get ready!',
    time: '10m ago',
    eventId: '1',
  },
  {
    id: '2',
    type: 'suggestion',
    message: 'New workshop on UI/UX Design. Matches your "Design" interest.',
    time: '1h ago',
    eventId: '3',
  },
  {
    id: '3',
    type: 'update',
    message: 'Venue for "Encore" music fest has been updated to University Grounds.',
    time: '5h ago',
    eventId: '2',
  },
  {
    id: '4',
    type: 'reminder',
    message: 'Your registered event "Encore" is next week.',
    time: '1d ago',
    eventId: '2',
  },
];

export const getIconForNotification = (type: Notification['type']) => {
  switch (type) {
    case 'reminder':
      return Bell;
    case 'suggestion':
      return Lightbulb;
    case 'update':
      return Info;
    default:
      return Bell;
  }
};
