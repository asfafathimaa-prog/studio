import type { Event, User, Notification, EventCategory, UserInterest } from './types';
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

export const events: Event[] = [
  {
    id: '1',
    name: 'InnovateAI Hackathon',
    date: 'Oct 28, 2024',
    time: '9:00 AM - 9:00 PM',
    datetime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    organizer: 'Google Developer Group',
    college: 'College of Engineering, Trivandrum',
    category: 'tech',
    tags: ['Hackathon', 'AI', 'Coding'],
    recommendationType: 'recommended',
    posterUrl: imageMap['event-poster-1'].imageUrl,
    description: 'A 12-hour hackathon focused on building innovative solutions using Artificial Intelligence. Prizes worth $5000 to be won!',
    venue: 'Main Auditorium',
    attendees: [
      { name: 'Alice', avatarUrl: imageMap['attendee-1'].imageUrl },
      { name: 'Bob', avatarUrl: imageMap['attendee-2'].imageUrl },
    ],
    registeredUsers: ['1'],
    isCompleted: false,
  },
  {
    id: '2',
    name: 'Annual Music Fest "Encore"',
    date: 'Nov 5, 2024',
    time: '6:00 PM onwards',
    datetime: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    organizer: 'Music Club',
    college: 'MACE - Mar Athanasius College of Engineering, Kothamangalam',
    category: 'fests',
    tags: ['Fest', 'Music'],
    recommendationType: 'popular',
    posterUrl: imageMap['event-poster-2'].imageUrl,
    description: 'Get ready for the biggest musical night of the year! Featuring performances from famous bands and student artists.',
    venue: 'University Grounds',
    attendees: [
      { name: 'Charlie', avatarUrl: imageMap['attendee-3'].imageUrl },
      { name: 'Diana', avatarUrl: imageMap['attendee-4'].imageUrl },
      { name: 'Eve', avatarUrl: imageMap['attendee-1'].imageUrl },
    ],
    registeredUsers: ['1'],
    isCompleted: false,
  },
  {
    id: '3',
    name: 'Intro to UI/UX Design',
    date: 'Oct 29, 2024',
    time: '2:00 PM - 4:00 PM',
    datetime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000), // 2 days, 5 hours from now
    organizer: 'FOSS Club',
    college: 'College of Engineering, Trivandrum',
    category: 'workshops',
    tags: ['Workshop', 'Design'],
    posterUrl: imageMap['event-poster-3'].imageUrl,
    description: 'A hands-on workshop covering the fundamentals of User Interface and User Experience design. No prior experience required.',
    venue: 'Room 404, CS Block',
    attendees: [
      { name: 'Frank', avatarUrl: imageMap['attendee-2'].imageUrl },
    ],
    registeredUsers: [],
    isCompleted: false,
  },
  {
    id: '4',
    name: 'Inter-Department Cricket Tournament',
    date: 'Nov 1-3, 2024',
    time: 'All Day',
    datetime: new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000),
    organizer: 'NSS Unit',
    college: 'Government Engineering College, Barton Hill, Trivandrum',
    category: 'sports',
    tags: ['Sports', 'Tournament'],
    posterUrl: imageMap['event-poster-4'].imageUrl,
    description: 'The annual cricket showdown is here! Cheer for your department as they battle for the championship trophy.',
    venue: 'Main Sports Field',
    attendees: [],
    registeredUsers: [],
    isCompleted: false,
  },
  {
    id: '5',
    name: 'Traditional Dance Night',
    date: 'Sep 15, 2024',
    time: '7:00 PM - 9:00 PM',
    datetime: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
    organizer: 'Cultural Club',
    college: 'Rajagiri School of Engineering & Technology, Kakkanad',
    category: 'cultural',
    tags: ['Cultural', 'Dance'],
    posterUrl: imageMap['event-poster-5'].imageUrl,
    description: 'Experience the rich cultural heritage through a series of stunning traditional dance performances.',
    venue: 'Open Air Theatre',
    attendees: [],
    registeredUsers: ['1'],
    isCompleted: true,
  },
  {
    id: '6',
    name: 'IEEE Workshop on Robotics',
    date: 'Nov 8, 2024',
    time: '10:00 AM - 4:00 PM',
    datetime: new Date(now.getTime() + 13 * 24 * 60 * 60 * 1000),
    organizer: 'IEEE Student Branch',
    college: 'TKM College of Engineering, Kollam',
    category: 'workshops',
    tags: ['Robotics', 'Tech', 'Workshop'],
    posterUrl: imageMap['event-poster-3'].imageUrl,
    description: 'Build and program your own robot in this intensive one-day workshop by IEEE.',
    venue: 'Robotics Lab',
    attendees: [],
    registeredUsers: [],
    isCompleted: false,
  },
  {
    id: '7',
    name: 'NSS Blood Donation Camp',
    date: 'Nov 12, 2024',
    time: '9:00 AM - 5:00 PM',
    datetime: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000),
    organizer: 'NSS Unit',
    college: 'NSS College of Engineering, Palakkad',
    category: 'social',
    tags: ['Social Service', 'Health'],
    posterUrl: imageMap['event-poster-4'].imageUrl,
    description: 'Donate blood and save lives. A noble cause organized by the NSS unit.',
    venue: 'College Auditorium',
    attendees: [],
    registeredUsers: [],
    isCompleted: false,
  },
  {
    id: '8',
    name: 'FOSS Meetup: Linux & Open Source',
    date: 'Nov 15, 2024',
    time: '3:00 PM - 5:00 PM',
    datetime: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
    organizer: 'FOSS Club',
    college: 'Model Engineering College, Thrikkakara',
    category: 'tech',
    tags: ['FOSS', 'Linux', 'Tech'],
    posterUrl: imageMap['event-poster-1'].imageUrl,
    description: 'Join the FOSS community to discuss the latest in open-source software and Linux.',
    venue: 'Seminar Hall',
    attendees: [],
    registeredUsers: [],
    isCompleted: false,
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
  eventsAttended: ['5'],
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
