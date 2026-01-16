'use client';

import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EventCategory } from '@/lib/types';
import { Card } from './ui/card';
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type EventFiltersProps = {
  categories: EventCategory[];
  colleges: string[];
  clubs: string[];
  onFilterChange: (filters: { category: string; college: string; club: string }) => void;
  filters: { category: string; college: string; club: string };
};

export function EventFilters({ categories, colleges, clubs, onFilterChange, filters }: EventFiltersProps) {
  const [open, setOpen] = React.useState(false)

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

        {/* College Filter - Combobox */}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
            >
              <span className="truncate">
                {filters.college === 'all' ? 'All Colleges' : filters.college}
              </span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
            <Command>
              <CommandInput placeholder="Search college..." />
              <CommandEmpty>No college found.</CommandEmpty>
              <CommandList>
                <CommandGroup>
                  <CommandItem
                      value="all"
                      onSelect={(currentValue) => {
                        handleCollegeChange(currentValue)
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          filters.college === "all" ? "opacity-100" : "opacity-0"
                        )}
                      />
                      All Colleges
                    </CommandItem>
                  {colleges.map((college) => (
                    <CommandItem
                      key={college}
                      value={college}
                      onSelect={(currentValue) => {
                        handleCollegeChange(currentValue)
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          filters.college === college ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <span className="truncate">{college}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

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
