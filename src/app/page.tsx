import { events, eventCategories } from '@/lib/data';
import EventCard from '@/components/EventCard';
import { EventCategoryFilters } from '@/components/EventCategoryFilters';

export default function Home() {
  return (
    <div className="container mx-auto sm:px-4">
      <EventCategoryFilters categories={eventCategories} />
      <section className="px-4">
        <h2 className="text-xl font-bold font-headline mb-4">Upcoming Events</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>
    </div>
  );
}
