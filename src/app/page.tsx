'use client';

import { useState, useMemo, useEffect } from 'react';
import { eventCategories } from '@/lib/data';
import { ktuColleges } from '@/lib/colleges';
import EventCard from '@/components/EventCard';
import { EventFilters } from '@/components/EventFilters';
import { useUser, useCollection } from '@/firebase';
import { recommendEvents } from '@/ai/flows/smart-event-recommendations';
import type { Event } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Timestamp, where, orderBy } from 'firebase/firestore';

export default function Home() {
  const { user } = useUser();
  const [filters, setFilters] = useState({
    category: 'all',
    college: 'all',
    club: 'all',
  });

  // Fetch all events for AI recommendations and for deriving the list of clubs
  const { data: allEvents, loading: allEventsLoading } = useCollection<Event>('events');

  const [recommendedEvents, setRecommendedEvents] = useState<Event[]>([]);
  const [isRecommending, setIsRecommending] = useState(false);

  useEffect(() => {
    const getRecommendations = async () => {
      if (user?.profile?.interests && user.profile.interests.length > 0 && allEvents) {
        setIsRecommending(true);
        try {
          const upcomingEvents = allEvents.filter(e => (e.datetime as Timestamp).toDate() > new Date());
          const pastEventIds = new Set(user.profile?.eventsAttended || []);
          const pastEvents = allEvents.filter(e => pastEventIds.has(e.id));
          
          const interestNames = user.profile.interests;

          const { recommendedEvents: recommendedEventIds } = await recommendEvents({
            interests: interestNames,
            pastEvents: pastEvents.map(e => ({ id: e.id, name: e.name, category: e.category, tags: e.tags })),
            allEvents: upcomingEvents.map(e => ({ id: e.id, name: e.name, category: e.category, tags: e.tags })),
          });

          if (recommendedEventIds) {
            const recommended = upcomingEvents.filter(event => recommendedEventIds.includes(event.id));
            setRecommendedEvents(recommended);
          }
        } catch (error) {
          console.error("Failed to get event recommendations:", error);
        } finally {
          setIsRecommending(false);
        }
      }
    };

    getRecommendations();
  }, [user, allEvents]);
  
  const clubs = useMemo(() => {
    if (!allEvents) return [];
    const allClubs = allEvents.map(event => event.organizer);
    return [...new Set(allClubs)];
  }, [allEvents]);

  const queryConstraints = useMemo(() => {
    const constraints: any[] = [
        where('status', '==', 'published'),
        where('datetime', '>=', new Date()),
        orderBy('datetime', 'asc'),
    ];
    if (filters.category !== 'all') {
        constraints.push(where('category', '==', filters.category));
    }
    if (filters.college !== 'all') {
        constraints.push(where('collegeName', '==', filters.college));
    }
    if (filters.club !== 'all') {
        constraints.push(where('organizer', '==', filters.club));
    }
    return constraints;
  }, [filters]);

  const { data: upcomingEvents, loading: eventsLoading } = useCollection<Event>('events', {
    constraints: queryConstraints,
  });

  const recommendedEventIds = useMemo(() => new Set(recommendedEvents.map(e => e.id)), [recommendedEvents]);

  const filteredEvents = useMemo(() => {
    if (!upcomingEvents) return [];
    return upcomingEvents.filter(event => !recommendedEventIds.has(event.id));
  }, [upcomingEvents, recommendedEventIds]);

  const isLoading = eventsLoading || allEventsLoading;

  return (
    <div className="container mx-auto sm:px-4 py-6">
      <EventFilters
        categories={eventCategories}
        colleges={ktuColleges}
        clubs={clubs}
        onFilterChange={setFilters}
        filters={filters}
      />
      
      {user && (
        <section className="px-4 mb-8">
           <h2 className="text-xl font-bold font-headline mb-4">
            Recommended For You
          </h2>
          {isRecommending ? (
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-80 w-full" />
                <Skeleton className="h-80 w-full" />
                <Skeleton className="h-80 w-full" />
            </div>
          ) : recommendedEvents.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendedEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            !isRecommending && <p className="text-muted-foreground text-center py-4">
              Select some interests in your profile to get recommendations!
            </p>
          )}
        </section>
      )}

      <section className="px-4">
        <h2 className="text-xl font-bold font-headline mb-4">
          Upcoming Events
        </h2>
        {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-80 w-full" />
              <Skeleton className="h-80 w-full" />
              <Skeleton className="h-80 w-full" />
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            No upcoming events match your filters.
          </p>
        )}
      </section>
    </div>
  );
}
