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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar as CalendarIcon, ShieldAlert } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

const eventSchema = z.object({
  name: z.string().min(3, 'Event name must be at least 3 characters'),
  organizer: z.string().min(3, 'Club name is required'),
  collegeName: z.string().min(3, 'College name is required'),
  category: z.string({ required_error: 'Please select a category' }),
  datetime: z.date({ required_error: 'Please select a date and time' }).refine(date => date > new Date(), 'Event date must be in the future'),
  venue: z.string().min(3, 'Venue is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  registrationInfo: z.string().min(3, 'Registration details are required'),
  tags: z.string().min(3, 'Please add at least one tag'),
  poster: z.any().optional(),
});

export default function CreateEventPage() {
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
      organizer: '',
      collegeName: user?.profile?.college || '',
      description: '',
      venue: '',
      registrationInfo: '',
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
  
  if (user.profile?.role !== 'Club Execom') {
    return (
        <div className="container py-12">
             <Alert variant="destructive" className="max-w-xl mx-auto">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Access Denied</AlertTitle>
                <AlertDescription>
                    You do not have permission to create events. This feature is restricted to the "Club Execom" role.
                    <Button asChild variant="secondary" className="mt-4">
                        <Link href="/">Back to Home</Link>
                    </Button>
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  const onSubmit = async (values: z.infer<typeof eventSchema>) => {
    if (!firestore || !storage) {
      toast({
        variant: 'destructive',
        title: 'Firebase Not Ready',
        description: 'The connection to the database is not available. Please try again later.',
      });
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
          collegeName: values.collegeName,
          collegeId: slugify(values.collegeName),
          registrationInfo: values.registrationInfo,
          status: 'published' as const,
      };
      
      await addEvent(firestore, user.uid, eventData);

      toast({
        title: 'Event Published!',
        description: 'Your event has been successfully created.',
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
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Create a New Event</CardTitle>
          <CardDescription>Fill out the details below to publish your event to the app.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Title</FormLabel>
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
                    name="organizer"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Club Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Google Developer Group" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                  />
                 <FormField
                    control={form.control}
                    name="collegeName"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>College Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your college name" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                  />
              </div>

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

              <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="datetime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Event Date & Time</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? (
                                  format(field.value, "PPP p")
                                ) : (
                                  <span>Pick a date and time</span>
                                )}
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
                        <FormLabel>Venue / Location</FormLabel>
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Provide a detailed description of the event" {...field} rows={5} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="registrationInfo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Registration Details</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter registration link or instructions" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (comma-separated)</FormLabel>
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

              <Button type="submit" disabled={isSubmitting || isUploading} className="w-full" size="lg">
                {isSubmitting ? 'Publishing Event...' : isUploading ? 'Waiting for upload...' : 'Publish Event'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
