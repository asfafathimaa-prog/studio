'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, notFound, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { registerForEvent, unregisterForEvent } from '@/firebase/events/service';
import type { Event } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Pin, Share2, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const EventDetailsPage = () => {
  const params = useParams();
  const eventId = params.id as string;
  
  const { data: event, loading: eventLoading } = useDoc<Event>(`events/${eventId}`);

  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isRegistering, setIsRegistering] = useState(false);
  const [formattedDate, setFormattedDate] = useState({ date: '', time: '' });

  useEffect(() => {
    if (event?.datetime) {
      const eventDate = (event.datetime as Timestamp).toDate();
      setFormattedDate({
        date: format(eventDate, 'PPP'),
        time: format(eventDate, 'p'),
      });
    }
  }, [event]);


  if (eventLoading) {
    return (
      <div>
        <Skeleton className="h-64 w-full" />
        <div className="container -mt-16 relative pb-12">
          <div className="max-w-3xl mx-auto">
            <Card className="p-6 mb-6">
              <Skeleton className="h-8 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto mt-2" />
            </Card>
            <Skeleton className="h-40 w-full mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    notFound();
  }

  const isRegistered = user?.profile?.eventsRegistered?.includes(event.id);

  const handleRegisterClick = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!firestore) return;

    setIsRegistering(true);
    try {
      if (isRegistered) {
        await unregisterForEvent(firestore, user.uid, event.id);
        toast({ title: 'Successfully unregistered from the event.' });
      } else {
        await registerForEvent(firestore, user.uid, event.id);
        toast({ title: 'Successfully registered for the event!' });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Registration failed',
        description: 'Could not update your registration. Please try again.',
      });
    } finally {
      setIsRegistering(false);
    }
  };


  return (
    <div>
      <div className="relative h-64 w-full">
        <Image
          src={event.posterUrl}
          alt={event.name}
          fill
          className="object-cover"
          data-ai-hint="event poster"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
      </div>

      <div className="container -mt-16 relative pb-12">
        <div className="max-w-3xl mx-auto">
          <Card className="p-6 mb-6">
            <h1 className="text-3xl font-bold font-headline text-center">{event.name}</h1>
            <p className="text-center text-muted-foreground mt-2">Organized by {event.organizer}</p>
            <div className="mt-4 flex justify-center flex-wrap gap-2">
              {event.tags.map(tag => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </Card>

          <div className="grid md:grid-cols-1 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4 text-sm text-foreground">
                  <div className="flex items-start gap-4">
                    <Calendar className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Date & Time</p>
                       {formattedDate.date ? (
                        <p className="text-muted-foreground">{formattedDate.date} at {formattedDate.time}</p>
                      ) : (
                        <Skeleton className="h-5 w-40" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Pin className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                     <div>
                      <p className="font-semibold">Venue</p>
                      <p className="text-muted-foreground">{event.venue}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardContent className="p-6">
              <h2 className="font-headline text-xl font-semibold mb-2">About this event</h2>
              <p className="text-muted-foreground whitespace-pre-line">{event.description}</p>
            </CardContent>
          </Card>
          
           <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button size="lg" className="w-full" onClick={handleRegisterClick} disabled={isRegistering}>
                 {isRegistered ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Registered
                  </>
                ) : (
                  '✅ Register Now'
                )}
              </Button>
              <Button size="lg" variant="outline" className="w-full">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
