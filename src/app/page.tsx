'use client';

import { useState, useMemo, useEffect } from 'react';
import { events, eventCategories, userInterests } from '@/lib/data';
import { ktuColleges } from '@/lib/colleges';
import EventCard from '@/components/EventCard';
import { EventFilters } from '@/components/EventFilters';
import { useUser } from '@/firebase';
import { recommendEvents } from '@/ai/flows/smart-event-recommendations';
import type { Event } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { user } = useUser();
  const [filters, setFilters] = useState({
    category: 'all',
    college: 'all',
    club: 'all',
  });

  const [recommendedEvents, setRecommendedEvents] = useState<Event[]>([]);
  const [isRecommending, setIsRecommending] = useState(false);

  useEffect(() => {
    const getRecommendations = async () => {
      if (user?.profile?.interests && user.profile.interests.length > 0) {
        setIsRecommending(true);
        try {
          const upcomingEvents = events.filter(e => !e.isCompleted);
          const pastEvents = events.filter(e => user.profile?.eventsAttended?.includes(e.id));
          
          const interestNames = user.profile.interests.map(interestId => {
            return userInterests.find(i => i.id === interestId)?.name || interestId;
          });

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
          // Fail silently without showing an error to the user
        } finally {
          setIsRecommending(false);
        }
      }
    };

    getRecommendations();
  }, [user]);

  const clubs = useMemo(() => {
    const allClubs = events.map(event => event.organizer);
    return [...new Set(allClubs)];
  }, []);

  const filteredEvents = useMemo(() => {
    const recommendedEventIds = new Set(recommendedEvents.map(e => e.id));
    return events.filter(event => {
      if (recommendedEventIds.has(event.id)) return false; // Exclude recommended events

      const categoryMatch = filters.category === 'all' || event.category === filters.category;
      const collegeMatch = filters.college === 'all' || event.college === filters.college;
      const clubMatch = filters.club === 'all' || event.organizer === filters.club;
      return categoryMatch && collegeMatch && clubMatch && !event.isCompleted;
    });
  }, [filters, recommendedEvents]);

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
            <p className="text-muted-foreground text-center py-4">
              Select some interests in your profile to get recommendations!
            </p>
          )}
        </section>
      )}

      <section className="px-4">
        <h2 className="text-xl font-bold font-headline mb-4">
          {filteredEvents.length > 0 ? 'Upcoming Events' : 'No Events Found'}
        </h2>
        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            Try adjusting your filters to find more events.
          </p>
        )}
      </section>
    </div>
  );
}
