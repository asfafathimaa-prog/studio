'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import type { EventCategory } from '@/lib/types';

type EventCategoryFiltersProps = {
  categories: EventCategory[];
};

export function EventCategoryFilters({ categories }: EventCategoryFiltersProps) {
  const [selected, setSelected] = useState<string>('all');
  const allCategories = [{ id: 'all', name: 'All', icon: '✨' }, ...categories];

  return (
    <ScrollArea className="w-full whitespace-nowrap py-4">
      <div className="flex w-max space-x-2 px-4">
        {allCategories.map((category) => (
          <Button
            key={category.id}
            variant={selected === category.id ? 'default' : 'outline'}
            className="rounded-full shadow-sm"
            onClick={() => setSelected(category.id)}
          >
            {category.icon}
            <span className="ml-2">{category.name}</span>
          </Button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" className="invisible" />
    </ScrollArea>
  );
}
