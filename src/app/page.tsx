'use client';

import { useState, useMemo } from 'react';
import { events, eventCategories } from '@/lib/data';
import { ktuColleges } from '@/lib/colleges';
import EventCard from '@/components/EventCard';
import { EventFilters } from '@/components/EventFilters';

export default function Home() {
  const [filters, setFilters] = useState({
    category: 'all',
    college: 'all',
    club: 'all',
  });

  const clubs = useMemo(() => {
    const allClubs = events.map(event => event.organizer);
    return [...new Set(allClubs)];
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const categoryMatch = filters.category === 'all' || event.category === filters.category;
      const collegeMatch = filters.college === 'all' || event.college === filters.college;
      const clubMatch = filters.club === 'all' || event.organizer === filters.club;
      return categoryMatch && collegeMatch && clubMatch;
    });
  }, [filters]);

  return (
    <div className="container mx-auto sm:px-4 py-6">
      <EventFilters
        categories={eventCategories}
        colleges={ktuColleges}
        clubs={clubs}
        onFilterChange={setFilters}
        filters={filters}
      />
      <section className="px-4">
        <h2 className="text-xl font-bold font-headline mb-4">
          {filteredEvents.length > 0 ? 'Upcoming Events' : 'No Events Found'}
        </h2>
        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            Try adjusting your filters to find more events.
          </p>
        )}
      </section>
    </div>
  );
}
