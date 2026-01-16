'use client';

import Image from 'next/image';
import { user, userInterests } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ktuColleges } from '@/lib/colleges';
import { Camera } from 'lucide-react';

const ProfilePage = () => {
  const userInterestDetails = userInterests.filter(interest => user.interests.includes(interest.id));

  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold font-headline mb-6">My Profile</h1>
      
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-primary/20">
                <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <Button size="icon" className="absolute bottom-0 right-0 rounded-full h-8 w-8">
                <Camera className="h-4 w-4" />
                <span className="sr-only">Change photo</span>
              </Button>
            </div>
            <div className='grid gap-2'>
                <Label htmlFor="full-name">Full Name</Label>
                <Input id="full-name" defaultValue={user.name} />
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Input id="department" defaultValue={user.department} />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="year">Year of Study</Label>
                <Select defaultValue={String(user.year)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select your year of study" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1">First Year</SelectItem>
                        <SelectItem value="2">Second Year</SelectItem>
                        <SelectItem value="3">Third Year</SelectItem>
                        <SelectItem value="4">Fourth Year</SelectItem>
                    </SelectContent>
                </Select>
            </div>
             <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="college">College</Label>
                <Select defaultValue="College of Engineering, Trivandrum">
                    <SelectTrigger>
                        <SelectValue placeholder="Select your college" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                        {ktuColleges.map((college) => (
                            <SelectItem key={college} value={college}>{college}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>My Interests</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {userInterestDetails.map(interest => (
                <Badge key={interest.id} variant="secondary" className="text-base px-3 py-1">
                  <interest.icon className="h-4 w-4 mr-2" />
                  {interest.name}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Save Changes</Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default ProfilePage;
