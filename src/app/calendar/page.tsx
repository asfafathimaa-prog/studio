'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { format, isSameDay } from 'date-fns';
import { useUser, useCollection } from '@/firebase';
import type { Event } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { Calendar } from '@/components/ui/calendar';
import EventCard from '@/components/EventCard';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { user, loading: userLoading } = useUser();
  const { data: events, loading: eventsLoading } = useCollection<Event>('events', {
    enabled: !!user,
  });

  const eventsOnSelectedDate = useMemo(() => {
    if (!events || !date) return [];
    return events
      .filter(event => {
        const eventDate = (event.datetime as Timestamp).toDate();
        return isSameDay(eventDate, date);
      })
      .sort((a, b) => {
        const dateA = (a.datetime as Timestamp).toDate().getTime();
        const dateB = (b.datetime as Timestamp).toDate().getTime();
        return dateA - dateB;
      });
  }, [events, date]);
  
  const eventDays = useMemo(() => {
    if (!events) return [];
    return events.map(event => (event.datetime as Timestamp).toDate());
  }, [events]);

  const isLoading = userLoading || (user && eventsLoading);

  if (isLoading) {
    return (
      <div className="container py-6">
        <h1 className="text-3xl font-bold font-headline mb-6">Event Calendar</h1>
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="p-2 self-start">
             <Skeleton className="w-[280px] h-[320px] sm:w-[350px] sm:h-[380px]" />
          </Card>
          <div className="space-y-4">
             <Skeleton className="h-8 w-1/2" />
             <div className="space-y-4 pr-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
        <div className="container py-6 text-center">
            <h1 className="text-3xl font-bold font-headline mb-6">Event Calendar</h1>
            <div className="py-12 text-muted-foreground border-2 border-dashed rounded-lg mt-6">
                <h3 className="text-lg font-semibold text-foreground">View the Full Calendar</h3>
                <p className="mt-2">Please log in or create an account to browse events by date.</p>
                 <Button asChild className="mt-4">
                    <Link href="/login">Login</Link>
                </Button>
            </div>
        </div>
    );
  }


  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold font-headline mb-6">Event Calendar</h1>
      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="p-2 self-start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="p-0"
            modifiers={{ hasEvents: eventDays }}
            modifiersClassNames={{
              hasEvents: 'has-events',
            }}
          />
        </Card>
        <div className="space-y-4">
          <h2 className="text-xl font-bold font-headline">
            Events for {date ? format(date, 'PPP') : '...'}
          </h2>
          {eventsOnSelectedDate.length > 0 ? (
             <ScrollArea className="h-[60vh]">
                <div className="space-y-4 pr-4">
                    {eventsOnSelectedDate.map(event => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            </ScrollArea>
          ) : (
            <div className="flex items-center justify-center text-muted-foreground pt-16">
              <p>No events scheduled for this day.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
