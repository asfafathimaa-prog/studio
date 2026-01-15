import Link from 'next/link';
import Image from 'next/image';
import { user, events } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Bell, Calendar, Clock, Pin, AlertTriangle } from 'lucide-react';
import Countdown from '@/components/Countdown';
import type { Event } from '@/lib/types';

const MyEventsPage = () => {
  const registeredEventIds = new Set(user.eventsRegistered);
  const myEvents = events.filter(event => registeredEventIds.has(event.id));

  const upcomingEvents = myEvents.filter(event => !event.isCompleted).sort((a,b) => a.datetime.getTime() - b.datetime.getTime());
  const completedEvents = myEvents.filter(event => event.isCompleted);
  
  const clashes = new Map<string, boolean>();

  // Simple clash detection (assumes 2-hour duration for all events)
  for (let i = 0; i < upcomingEvents.length; i++) {
    for (let j = i + 1; j < upcomingEvents.length; j++) {
      const eventA = upcomingEvents[i];
      const eventB = upcomingEvents[j];
      const eventAEndTime = new Date(eventA.datetime.getTime() + 2 * 60 * 60 * 1000);
      if (eventB.datetime < eventAEndTime) {
        clashes.set(eventA.id, true);
        clashes.set(eventB.id, true);
      }
    }
  }

  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold font-headline mb-6">My Events</h1>

      <Tabs defaultValue="upcoming">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-6">
          <div className="space-y-6">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <EventItem key={event.id} event={event} hasClash={clashes.has(event.id)} />
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">You have no upcoming events.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <div className="space-y-6">
            {completedEvents.length > 0 ? (
              completedEvents.map(event => <EventItem key={event.id} event={event} />)
            ) : (
              <p className="text-muted-foreground text-center py-8">You haven't attended any events yet.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

function EventItem({ event, hasClash }: { event: Event, hasClash?: boolean }) {
  return (
     <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <Image
            src={event.posterUrl}
            alt={event.name}
            width={100}
            height={100}
            className="rounded-lg w-24 h-24 object-cover"
            data-ai-hint="event poster"
          />
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <Link href={`/events/${event.id}`}>
                <h3 className="font-headline font-semibold leading-tight hover:underline">{event.name}</h3>
              </Link>
              {!event.isCompleted && <Countdown targetDate={event.datetime} />}
            </div>
             <div className="text-sm text-muted-foreground mt-2 space-y-1">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>{event.date} at {event.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <Pin className="w-3.5 h-3.5" />
                <span>{event.venue}</span>
              </div>
            </div>
          </div>
        </div>
        {!event.isCompleted && (
          <>
            <Separator className="my-4" />
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Switch id={`reminder-${event.id}`} />
                <label htmlFor={`reminder-${event.id}`} className="text-sm font-medium flex items-center gap-2"><Bell className="w-4 h-4" /> Reminder</label>
              </div>
              <div className="flex items-center gap-2">
                 {hasClash && (
                   <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <AlertTriangle className="w-5 h-5 text-destructive" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>This event clashes with another of your events.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <Button variant="outline" size="sm">Cancel</Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}


export default MyEventsPage;
