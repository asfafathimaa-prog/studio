import Image from 'next/image';
import Link from 'next/link';
import { user, userInterests } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Edit, Calendar } from 'lucide-react';

const ProfilePage = () => {
  const userInterestDetails = userInterests.filter(interest => user.interests.includes(interest.id));

  return (
    <div className="container py-6">
      <Card className="overflow-hidden">
        <CardContent className="p-6 text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
            <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait" />
            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <h1 className="text-2xl font-bold font-headline">{user.name}</h1>
          <p className="text-muted-foreground">{user.department} / Year {user.year}</p>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-primary">{user.eventsRegistered.length}</p>
              <p className="text-sm text-muted-foreground">Registered</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{user.eventsAttended.length}</p>
              <p className="text-sm text-muted-foreground">Attended</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Event Participation Score</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="flex items-center gap-4">
               <Progress value={user.participationScore} className="w-full" />
               <span className="font-bold text-primary">{user.participationScore}%</span>
             </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>My Interests</CardTitle>
          <Button variant="ghost" size="icon">
            <Edit className="h-4 w-4" />
          </Button>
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

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Badges Earned</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          {user.badges.map(badge => (
            <div key={badge.name} className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                <badge.icon className="w-8 h-8 text-primary" />
              </div>
              <p className="text-xs text-center font-medium">{badge.name}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button asChild size="lg" className="w-full mt-6">
        <Link href="/my-events">
          <Calendar className="mr-2 h-4 w-4" />
          View My Events
        </Link>
      </Button>
    </div>
  );
};

export default ProfilePage;
