import Link from 'next/link';
import Image from 'next/image';
import type { Event } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Pin, Users } from 'lucide-react';

type EventCardProps = {
  event: Event;
};

export default function EventCard({ event }: EventCardProps) {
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
              variant={event.recommendationType === 'recommended' ? 'default' : 'secondary'}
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
            <span>{event.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span>{event.time}</span>
          </div>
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
          <Button variant="outline" className="flex-1">Register</Button>
        </div>
      </CardContent>
    </Card>
  );
}
