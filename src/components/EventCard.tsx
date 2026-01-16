'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { Event } from '@/lib/types';
import { useUser, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { registerForEvent, unregisterForEvent } from '@/firebase/events/service';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, School, Check } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { Skeleton } from './ui/skeleton';


type EventCardProps = {
  event: Event;
};

export default function EventCard({ event }: EventCardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isRegistering, setIsRegistering] = useState(false);
  const [formattedDate, setFormattedDate] = useState({ date: '', time: '' });

  const isRegistered = user?.profile?.eventsRegistered?.includes(event.id);
  
  useEffect(() => {
    const eventDate = (event.datetime as Timestamp)?.toDate();
    if (eventDate) {
      setFormattedDate({
        date: format(eventDate, 'MMM d, yyyy'),
        time: format(eventDate, 'p'),
      });
    }
  }, [event.datetime]);


  const handleRegisterClick = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to event details page
    if (!user) {
      router.push('/login');
      return;
    }
    if (!firestore) return;

    setIsRegistering(true);
    try {
      if (isRegistered) {
        await unregisterForEvent(firestore, user.uid, event.id);
        toast({ title: "Successfully unregistered from the event." });
      } else {
        await registerForEvent(firestore, user.uid, event.id);
        toast({ title: "Successfully registered for the event!" });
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
    <Card className="overflow-hidden transition-all hover:shadow-lg">
      <Link href={`/events/${event.id}`} className="block">
        <div className="relative">
          <Image
            src={event.posterUrl}
            alt={event.name}
            width={600}
            height={400}
            className="w-full h-40 object-cover"
            data-ai-hint="event poster"
          />
          {event.recommendationType && (
            <Badge
              variant={event.recommendationType === 'recommended' ? 'default' : 'popular'}
              className="absolute top-2 left-2"
            >
              {event.recommendationType === 'recommended' ? 'Recommended for you' : 'Popular this week'}
            </Badge>
          )}
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/events/${event.id}`}>
          <h3 className="font-headline text-lg font-semibold leading-tight truncate hover:underline">
            {event.name}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground mt-1">
          Organized by {event.organizer}
        </p>
        <div className="mt-3 text-sm text-muted-foreground space-y-1.5">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            {formattedDate.date ? <span>{formattedDate.date}</span> : <Skeleton className="h-4 w-24" />}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
             {formattedDate.time ? <span>{formattedDate.time}</span> : <Skeleton className="h-4 w-16" />}
          </div>
          {event.collegeName && (
            <div className="flex items-center gap-2">
              <School className="w-4 h-4 text-primary" />
              <span className="truncate">{event.collegeName}</span>
            </div>
          )}
        </div>
        <div className="mt-3 flex gap-2 flex-wrap">
          {event.tags.map(tag => (
            <Badge key={tag} variant="outline">{tag}</Badge>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-4">
          <Button asChild className="flex-1">
            <Link href={`/events/${event.id}`}>View Details</Link>
          </Button>
          <Button
            variant={isRegistered ? 'secondary' : 'outline'}
            className="flex-1"
            onClick={handleRegisterClick}
            disabled={isRegistering}
          >
            {isRegistering ? 'Please wait...' : isRegistered ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Registered
              </>
            ) : 'Register'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}