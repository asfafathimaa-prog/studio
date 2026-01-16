'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EventCategory } from '@/lib/types';
import { Card } from './ui/card';

type EventFiltersProps = {
  categories: EventCategory[];
  colleges: string[];
  clubs: string[];
  onFilterChange: (filters: { category: string; college: string; club: string }) => void;
  filters: { category: string; college: string; club: string };
};

export function EventFilters({ categories, colleges, clubs, onFilterChange, filters }: EventFiltersProps) {
  const handleCategoryChange = (value: string) => {
    onFilterChange({ ...filters, category: value });
  };

  const handleCollegeChange = (value: string) => {
    onFilterChange({ ...filters, college: value });
  };

  const handleClubChange = (value: string) => {
    onFilterChange({ ...filters, club: value });
  };


  return (
    <Card className="p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Category Filter */}
        <Select onValueChange={handleCategoryChange} value={filters.category}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* College Filter */}
        <Select onValueChange={handleCollegeChange} value={filters.college}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by college" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            <SelectItem value="all">All Colleges</SelectItem>
            {colleges.map((college) => (
              <SelectItem key={college} value={college}>
                {college}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Club Filter */}
        <Select onValueChange={handleClubChange} value={filters.club}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by club" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Clubs</SelectItem>
            {clubs.map((club) => (
              <SelectItem key={club} value={club}>
                {club}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
}
