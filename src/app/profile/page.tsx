'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { userInterests } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ktuColleges } from '@/lib/colleges';
import { Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useRouter } from 'next/navigation';


const ProfilePage = () => {
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
      return;
    }
    
    if (user?.profile) {
      setProfile(user.profile);
    } else if(user) {
      setProfile({
        uid: user.uid,
        name: user.displayName || '',
        email: user.email || '',
        avatarUrl: user.photoURL || '',
        interests: [],
      })
    }
  }, [user, userLoading, router]);

  const handleSave = () => {
    if (!firestore || !user) return;
    setIsSaving(true);
    const userRef = doc(firestore, 'users', user.uid);
    
    setDoc(userRef, profile, { merge: true })
      .then(() => {
        toast({
          title: "Profile saved!",
          description: "Your profile has been updated.",
        });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: profile,
          uid: user.uid,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSaving(false);
      });
  };
  
  const handleInterestToggle = (interestId: string) => {
    setProfile(p => {
      const currentInterests = p.interests || [];
      const newInterests = currentInterests.includes(interestId)
        ? currentInterests.filter(id => id !== interestId)
        : [...currentInterests, interestId];
      return { ...p, interests: newInterests };
    });
  };

  if (userLoading || !user) {
    return (
      <div className="container py-6">
        <h1 className="text-3xl font-bold font-headline mb-6">My Profile</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold font-headline mb-6">My Profile</h1>
      
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-primary/20">
                <AvatarImage src={profile.avatarUrl || undefined} alt={profile.name} data-ai-hint="person portrait" />
                <AvatarFallback>{profile.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <Button size="icon" className="absolute bottom-0 right-0 rounded-full h-8 w-8">
                <Camera className="h-4 w-4" />
                <span className="sr-only">Change photo</span>
              </Button>
            </div>
            <div className='grid gap-2 w-full'>
                <Label htmlFor="full-name">Full Name</Label>
                <Input 
                  id="full-name" 
                  value={profile.name || ''} 
                  onChange={(e) => setProfile(p => ({...p, name: e.target.value}))}
                />
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Input 
                  id="department" 
                  value={profile.department || ''}
                  onChange={(e) => setProfile(p => ({...p, department: e.target.value}))}
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="year">Year of Study</Label>
                <Select 
                  value={String(profile.year || '')}
                  onValueChange={(value) => setProfile(p => ({...p, year: Number(value)}))}
                >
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
                <Select 
                  value={profile.college || ''}
                  onValueChange={(value) => setProfile(p => ({...p, college: value}))}
                >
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
              {userInterests.map(interest => {
                const isSelected = profile.interests?.includes(interest.id);
                return (
                    <Badge
                        key={interest.id}
                        variant={isSelected ? "default" : "secondary"}
                        className="text-base px-3 py-1 cursor-pointer"
                        onClick={() => handleInterestToggle(interest.id)}
                    >
                        <interest.icon className="h-4 w-4 mr-2" />
                        {interest.name}
                    </Badge>
                )
              })}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default ProfilePage;
