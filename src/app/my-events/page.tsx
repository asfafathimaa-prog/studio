'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useUser, useCollection, useFirestore } from '@/firebase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Bell, Calendar, Pin, AlertTriangle } from 'lucide-react';
import Countdown from '@/components/Countdown';
import type { Event } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { unregisterForEvent } from '@/firebase/events/service';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';

const MyEventsPage = () => {
  const { user, loading: userLoading } = useUser();
  const { data: allEvents, loading: eventsLoading } = useCollection<Event>('events');
  const router = useRouter();
  
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [completedEvents, setCompletedEvents] = useState<Event[]>([]);
  const [clashes, setClashes] = useState(new Map<string, boolean>());
  const [isProcessing, setIsProcessing] = useState(true);

  const myEvents = useMemo(() => {
    if (!user || !allEvents) return [];
    const registeredEventIds = new Set(user.profile?.eventsRegistered || []);
    return allEvents.filter(event => registeredEventIds.has(event.id));
  }, [user, allEvents]);

  useEffect(() => {
    if (userLoading || eventsLoading) {
      return; // Wait until all data is loaded
    }
    
    const now = new Date();
    const upcoming = myEvents
      .filter(event => (event.datetime as Timestamp).toDate() > now)
      .sort((a,b) => (a.datetime as Timestamp).toMillis() - (b.datetime as Timestamp).toMillis());
      
    const completed = myEvents
      .filter(event => (event.datetime as Timestamp).toDate() <= now)
      .sort((a,b) => (b.datetime as Timestamp).toMillis() - (a.datetime as Timestamp).toMillis());
    
    setUpcomingEvents(upcoming);
    setCompletedEvents(completed);

    const detectedClashes = new Map<string, boolean>();
    // Simple clash detection (assumes 2-hour duration for all events)
    for (let i = 0; i < upcoming.length; i++) {
      for (let j = i + 1; j < upcoming.length; j++) {
        const eventA = upcoming[i];
        const eventB = upcoming[j];
        const eventADate = (eventA.datetime as Timestamp).toDate();
        const eventAEndTime = new Date(eventADate.getTime() + 2 * 60 * 60 * 1000);
        const eventBDate = (eventB.datetime as Timestamp).toDate();
        if (eventBDate < eventAEndTime && eventBDate > eventADate) {
          detectedClashes.set(eventA.id, true);
          detectedClashes.set(eventB.id, true);
        }
      }
    }
    setClashes(detectedClashes);
    setIsProcessing(false);
  }, [myEvents, userLoading, eventsLoading]);


  if (userLoading || eventsLoading) {
    return (
      <div className="container py-6">
        <h1 className="text-3xl font-bold font-headline mb-6">My Events</h1>
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }
  
  const renderTabContent = (isUpcoming: boolean) => {
    const events = isUpcoming ? upcomingEvents : completedEvents;
    const noEventsMessage = isUpcoming 
      ? "You have no upcoming events." 
      : "You haven't attended any events yet.";
      
    return (
      <div className="space-y-6">
        {events.length > 0 ? (
          events.map(event => (
            <EventItem 
              key={event.id} 
              event={event} 
              hasClash={isUpcoming && clashes.has(event.id)} 
              isCompleted={!isUpcoming} 
            />
          ))
        ) : (
          <p className="text-muted-foreground text-center py-8">{noEventsMessage}</p>
        )}
      </div>
    );
  }

  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold font-headline mb-6">My Events</h1>

      <Tabs defaultValue="upcoming">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        {isProcessing ? (
          <div className="space-y-4 mt-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <>
            <TabsContent value="upcoming" className="mt-6">
              {renderTabContent(true)}
            </TabsContent>

            <TabsContent value="completed" className="mt-6">
              {renderTabContent(false)}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
};

function EventItem({ event, hasClash, isCompleted }: { event: Event, hasClash?: boolean, isCompleted: boolean }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isCancelling, setIsCancelling] = useState(false);
  const [formattedDate, setFormattedDate] = useState({ date: '', time: '' });
  
  const eventDate = (event.datetime as Timestamp).toDate();

  useEffect(() => {
    if (eventDate) {
        setFormattedDate({
            date: format(eventDate, 'PPP'),
            time: format(eventDate, 'p'),
        });
    }
  }, [eventDate]);

  const handleCancelRegistration = async () => {
    if (!user || !firestore) return;
    setIsCancelling(true);
    try {
      await unregisterForEvent(firestore, user.uid, event.id);
      toast({ title: "Successfully unregistered from the event." });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Cancellation failed',
        description: 'Could not cancel your registration. Please try again.',
      });
    } finally {
      setIsCancelling(false);
    }
  }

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
              {!isCompleted && <Countdown targetDate={eventDate} />}
            </div>
             <div className="text-sm text-muted-foreground mt-2 space-y-1">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                 {formattedDate.date ? (
                  <span>{formattedDate.date} at {formattedDate.time}</span>
                ) : (
                  <Skeleton className="h-4 w-32" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <Pin className="w-3.5 h-3.5" />
                <span>{event.venue}</span>
              </div>
            </div>
          </div>
        </div>
        {!isCompleted && (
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
                <Button variant="outline" size="sm" onClick={handleCancelRegistration} disabled={isCancelling}>
                  {isCancelling ? 'Cancelling...' : 'Cancel'}
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default MyEventsPage;
