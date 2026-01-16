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
];

export const userInterests: UserInterest[] = [
  { id: 'coding', name: 'Coding', icon: Code },
  { id: 'ai', name: 'AI', icon: Bot },
  { id: 'design', name: 'Design', icon: Palette },
  { id: 'dance', name: 'Dance', icon: Music },
  { id: 'music', name: 'Music', icon: Music },
  { id: 'sports', name: 'Sports', icon: Trophy },
];

const now = new Date();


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
