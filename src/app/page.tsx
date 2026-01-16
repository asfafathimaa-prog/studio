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
import { Timestamp } from 'firebase/firestore';

export default function Home() {
  const { user } = useUser();
  const [filters, setFilters] = useState({
    category: 'all',
    college: 'all',
    club: 'all',
  });

  const { data: events, loading: eventsLoading } = useCollection<Event>('events', { isCollectionGroup: true });

  const [recommendedEvents, setRecommendedEvents] = useState<Event[]>([]);
  const [isRecommending, setIsRecommending] = useState(false);
  const [clientFilteredEvents, setClientFilteredEvents] = useState<Event[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // This ensures client-side-only logic runs after hydration.
    setIsClient(true);
  }, []);


  useEffect(() => {
    const getRecommendations = async () => {
      if (isClient && user?.profile?.interests && user.profile.interests.length > 0 && events) {
        setIsRecommending(true);
        try {
          const upcomingEvents = events.filter(e => (e.datetime as Timestamp).toDate() > new Date());
          const pastEventIds = new Set(user.profile?.eventsAttended || []);
          const pastEvents = events.filter(e => pastEventIds.has(e.id));
          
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
  }, [user, events, isClient]);

  const clubs = useMemo(() => {
    if (!events) return [];
    const allClubs = events.map(event => event.organizer);
    return [...new Set(allClubs)];
  }, [events]);

  useEffect(() => {
    if (isClient && events) {
        const recommendedEventIds = new Set(recommendedEvents.map(e => e.id));
        const now = new Date();
        const filtered = events.filter(event => {
          if (recommendedEventIds.has(event.id)) return false;
          
          const eventDate = (event.datetime as Timestamp).toDate();
          if (eventDate < now) return false;
    
          const categoryMatch = filters.category === 'all' || event.category === filters.category;
          const collegeMatch = filters.college === 'all' || event.collegeName === filters.college;
          const clubMatch = filters.club === 'all' || event.organizer === filters.club;
          return categoryMatch && collegeMatch && clubMatch;
        });
        setClientFilteredEvents(filtered);
    }
  }, [filters, events, recommendedEvents, isClient]);
  
  const filteredEvents = isClient ? clientFilteredEvents : [];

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
        {eventsLoading || !isClient ? (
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
