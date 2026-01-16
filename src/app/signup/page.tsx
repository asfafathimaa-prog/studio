'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ktuColleges } from "@/lib/colleges";
import Link from "next/link";
import { GoogleIcon } from "@/components/GoogleIcon";
import { signInWithGoogle } from "@/firebase/auth/service";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        router.push('/');
        toast({ title: 'Welcome!', description: 'Your account has been created successfully.' });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Uh oh! Sign-up failed.",
        description: "Please check your connection or try again. If this persists, your Firebase project might not be configured correctly.",
      });
      console.error(error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Sign Up</CardTitle>
          <CardDescription>
            Enter your information to create an account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="full-name">Full name</Label>
              <Input id="full-name" placeholder="Alex Johnson" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="college">College</Label>
                <Select>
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
             <div className="grid gap-2">
                <Label htmlFor="year">Year of Study</Label>
                <Select>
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
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" />
            </div>
            <Button type="submit" className="w-full">
              Create an account
            </Button>
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
              <GoogleIcon />
              <span className="ml-2">Sign up with Google</span>
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
