'use client';

import { useState, useMemo, useEffect } from 'react';
import { eventCategories, mockEvents } from '@/lib/data';
import { ktuColleges } from '@/lib/colleges';
import EventCard from '@/components/EventCard';
import { EventFilters } from '@/components/EventFilters';
import { useUser, useCollection } from '@/firebase';
import { recommendEvents } from '@/ai/flows/smart-event-recommendations';
import type { Event } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  const { user, loading: userLoading } = useUser();
  const [filters, setFilters] = useState({
    category: 'all',
    college: 'all',
    club: 'all',
  });

  // Fetch all events and filter on the client.
  const { data: firestoreEvents, loading: allEventsLoading } = useCollection<Event>('events');

  const allEvents = useMemo(() => {
    const eventsMap = new Map<string, Event>();
    // Add mock events first
    mockEvents.forEach(event => eventsMap.set(event.id, event as Event));
    // Then overwrite with any firestore events that have the same ID, and add new ones
    firestoreEvents?.forEach(event => eventsMap.set(event.id, event));
    return Array.from(eventsMap.values());
  }, [firestoreEvents]);


  const [recommendedEvents, setRecommendedEvents] = useState<Event[]>([]);
  const [isRecommending, setIsRecommending] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);

  useEffect(() => {
    const getRecommendations = async () => {
      if (user?.profile?.interests && user.profile.interests.length > 0 && allEvents) {
        setIsRecommending(true);
        try {
          const now = new Date();
          const upcomingEventsForAI = allEvents.filter(e => (e.datetime as Timestamp).toDate() > now && e.status === 'published');
          const pastEventIds = new Set(user.profile?.eventsAttended || []);
          const pastEvents = allEvents.filter(e => pastEventIds.has(e.id));
          
          const interestNames = user.profile.interests;

          const { recommendedEvents: recommendedEventIds } = await recommendEvents({
            interests: interestNames,
            pastEvents: pastEvents.map(e => ({ id: e.id, name: e.name, category: e.category, tags: e.tags })),
            allEvents: upcomingEventsForAI.map(e => ({ id: e.id, name: e.name, category: e.category, tags: e.tags })),
          });

          if (recommendedEventIds) {
            const recommended = upcomingEventsForAI.filter(event => recommendedEventIds.includes(event.id));
            setRecommendedEvents(recommended);
          }
        } catch (error) {
          console.error("Failed to get event recommendations:", error);
        } finally {
          setIsRecommending(false);
        }
      }
    };

    if (user && allEvents) {
        getRecommendations();
    }
  }, [user, allEvents]);
  
  const clubs = useMemo(() => {
    if (!allEvents) return [];
    const allClubs = allEvents
      .filter(event => event.status === 'published')
      .map(event => event.organizer);
    return [...new Set(allClubs)];
  }, [allEvents]);

  useEffect(() => {
    if (!allEvents) {
      setUpcomingEvents([]);
      return;
    }
    const now = new Date();
    const filtered = allEvents
      .filter(event => {
        const eventDate = (event.datetime as Timestamp)?.toDate();
        if (!eventDate) return false;

        const isPublished = event.status === 'published';
        const isUpcoming = eventDate >= now;
        const categoryMatch = filters.category === 'all' || event.category === filters.category;
        const collegeMatch = filters.college === 'all' || event.collegeName === filters.college;
        const clubMatch = filters.club === 'all' || event.organizer === filters.club;

        return isPublished && isUpcoming && categoryMatch && collegeMatch && clubMatch;
      })
      .sort((a,b) => (a.datetime as Timestamp).toMillis() - (b.datetime as Timestamp).toMillis());
    setUpcomingEvents(filtered);
  }, [allEvents, filters]);


  const recommendedEventIds = useMemo(() => new Set(recommendedEvents.map(e => e.id)), [recommendedEvents]);

  const filteredEvents = useMemo(() => {
    return upcomingEvents.filter(event => !recommendedEventIds.has(event.id));
  }, [upcomingEvents, recommendedEventIds]);

  const isLoading = allEventsLoading || userLoading;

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
        ) : !user && filteredEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-semibold text-foreground">Welcome to CampusPulse!</h3>
                <p className="mt-2">Please log in or create an account to get personalized event recommendations.</p>
                 <Button asChild className="mt-4">
                    <Link href="/login">Login</Link>
                </Button>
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
