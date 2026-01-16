'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter, notFound, useParams } from 'next/navigation';
import * as data from '@/lib/data';
import { useUser, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { registerForEvent, unregisterForEvent } from '@/firebase/events/service';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Pin, Users, Share2, MessageCircle, Check } from 'lucide-react';


type EventDetailsPageProps = {
  params: {
    id: string;
  };
};

const EventDetailsPage = ({ params: propsParams }: EventDetailsPageProps) => {
  const params = useParams();
  const event = data.events.find(e => e.id === params.id);
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isRegistering, setIsRegistering] = useState(false);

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

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4 text-sm text-foreground">
                  <div className="flex items-start gap-4">
                    <Calendar className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Date & Time</p>
                      <p className="text-muted-foreground">{event.date} at {event.time}</p>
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

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Users className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Who's Attending</p>
                    {event.attendees.length > 0 ? (
                      <div className="flex -space-x-2 mt-2">
                        {event.attendees.slice(0, 5).map(attendee => (
                          <Avatar key={attendee.name} className="border-2 border-background">
                            <AvatarImage src={attendee.avatarUrl} data-ai-hint="person smiling" />
                            <AvatarFallback>{attendee.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                        ))}
                        {event.attendees.length > 5 && (
                          <Avatar className="border-2 border-background">
                            <AvatarFallback>+{event.attendees.length - 5}</AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm mt-1">Be the first to join!</p>
                    )}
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
          
           <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <Button size="lg" variant="outline" className="w-full">
                <MessageCircle className="mr-2 h-4 w-4" />
                Join Chat
              </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
