'use client';

import { useState, useMemo } from 'react';
import { format, isSameDay } from 'date-fns';
import { events } from '@/lib/data';
import { Calendar } from '@/components/ui/calendar';
import EventCard from '@/components/EventCard';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const eventsOnSelectedDate = events
    .filter(event => date && isSameDay(event.datetime, date))
    .sort((a, b) => a.datetime.getTime() - b.datetime.getTime());
  
  const eventDays = useMemo(() => {
    return events.map(event => event.datetime);
  }, []);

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
