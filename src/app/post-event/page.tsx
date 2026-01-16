'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useUser, useFirestore, useStorage } from '@/firebase';
import { addEvent } from '@/firebase/events/service';
import { uploadFile } from '@/firebase/storage/service';
import { slugify } from '@/lib/utils';
import { eventCategories } from '@/lib/data';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';


const eventSchema = z.object({
  name: z.string().min(3, 'Event name must be at least 3 characters'),
  category: z.string({ required_error: 'Please select a category' }),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  datetime: z.date({ required_error: 'Please select a date and time' }).refine(date => date > new Date(), 'Event date must be in the future'),
  venue: z.string().min(3, 'Venue is required'),
  organizer: z.string().min(3, 'Organizer is required'),
  tags: z.string().min(3, 'Please add at least one tag'),
  poster: z.any().optional(),
});

export default function PostEventPage() {
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      name: '',
      description: '',
      venue: '',
      organizer: '',
      tags: '',
    },
  });

  const handlePosterChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!storage) {
      toast({ variant: 'destructive', title: 'Storage service not available.' });
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setPosterUrl(null);
    try {
      const url = await uploadFile(storage, file, 'event-posters');
      setPosterUrl(url);
      toast({ title: 'Poster uploaded successfully!' });
    } catch (error) {
      console.error("Error uploading poster:", error);
      toast({
        variant: 'destructive',
        title: 'Image Upload Failed',
        description: 'Could not upload the event poster. This is often due to missing Firebase Storage security rules.',
      });
    } finally {
      setIsUploading(false);
    }
  };


  if (userLoading) {
    return <div className="container py-6">Loading...</div>;
  }

  if (!user) {
    router.push('/login');
    return null;
  }
  
  if(!user.profile?.college) {
    return (
        <div className="container py-12">
             <Alert variant="destructive" className="max-w-xl mx-auto">
                <AlertTitle>Profile Incomplete</AlertTitle>
                <AlertDescription>
                    You must add your college to your profile before you can post an event.
                    <Button asChild variant="link" className="p-0 h-auto ml-2">
                        <Link href="/profile">Update Profile</Link>
                    </Button>
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  const onSubmit = async (values: z.infer<typeof eventSchema>) => {
    if (!user.profile?.college) {
      toast({
        variant: 'destructive',
        title: 'Profile Incomplete',
        description: 'Please add your college to your profile before posting an event.',
      });
      return;
    }
    
    if (!firestore || !storage) {
      toast({
        variant: 'destructive',
        title: 'Firebase Not Ready',
        description: 'The connection to the database is not available. Please try again later.',
      });
      console.error('Firestore or Storage service not available.');
      return;
    }
    
    if (!posterUrl) {
      toast({
        variant: 'destructive',
        title: 'Poster Required',
        description: 'Please upload an event poster and wait for it to finish.',
      });
      return;
    }


    setIsSubmitting(true);

    try {
      const eventData = {
          name: values.name,
          category: values.category,
          description: values.description,
          datetime: values.datetime,
          venue: values.venue,
          organizer: values.organizer,
          tags: values.tags.split(',').map(tag => tag.trim()),
          posterUrl,
          collegeName: user.profile.college,
          collegeId: slugify(user.profile.college),
          status: 'published' as const,
      };
      
      await addEvent(firestore, user.uid, eventData);

      toast({
        title: 'Event Posted!',
        description: 'Your event has been successfully published.',
      });
      
      router.push('/');

    } catch (error) {
        console.error("Error saving event to Firestore:", error);
        toast({
            variant: "destructive",
            title: "Event Save Failed",
            description: "Could not save the event details. You may not have permission to write to the events collection.",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="container py-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Post a New Event</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., InnovateAI Hackathon" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select an event category" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {eventCategories.map(cat => (
                                <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="organizer"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Organized By</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., Google Developer Group" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Tell us more about your event" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="datetime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date & Time</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP p")
                                ) : (
                                  <span>Pick a date and time</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                             <div className="p-3 border-t border-border">
                                <Input type="time" onChange={(e) => {
                                    const newDate = field.value || new Date();
                                    const [hours, minutes] = e.target.value.split(':');
                                    newDate.setHours(Number(hours), Number(minutes));
                                    field.onChange(newDate);
                                }} />
                            </div>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="venue"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Venue</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., Main Auditorium" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., AI, Hackathon, Coding" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="poster"
                render={({ field }) => (
                   <FormItem>
                    <FormLabel>Event Poster</FormLabel>
                    <FormControl>
                       <Input 
                        type="file" 
                        accept="image/*" 
                        onChange={handlePosterChange}
                        disabled={isUploading}
                      />
                    </FormControl>
                     {isUploading && (
                        <p className="text-sm text-muted-foreground mt-2">Uploading poster...</p>
                    )}
                    {posterUrl && !isUploading && (
                         <p className="text-sm text-green-500 mt-2">✓ Poster uploaded successfully.</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={isSubmitting || isUploading} className="w-full">
                {isSubmitting ? 'Publishing Event...' : isUploading ? 'Waiting for upload...' : 'Publish Event'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
