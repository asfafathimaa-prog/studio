'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ktuColleges } from "@/lib/colleges";
import Link from "next/link";
import { GoogleIcon } from "@/components/GoogleIcon";
import { signInWithGoogle, signUpWithEmail } from "@/firebase/auth/service";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { firebaseConfig } from "@/firebase/config";


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [year, setYear] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);

  const isConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';

  if (!isConfigured) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background p-4">
        <Card className="mx-auto w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-destructive">Firebase Not Configured</CardTitle>
            <CardDescription>
              Your app is not connected to Firebase. Authentication will not work until you configure it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Please follow these steps to get started:</p>
            <ol className="list-decimal list-inside space-y-2 text-sm text-foreground/80">
              <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline text-primary">Firebase Console</a> and create a project.</li>
              <li>In your project settings, find and copy your web app's configuration object.</li>
              <li>Paste the configuration into the file at: <br /><code className="bg-muted px-2 py-1 my-1 inline-block rounded text-sm font-semibold">src/firebase/config.ts</code></li>
            </ol>
            <p className="text-muted-foreground text-xs pt-2">
              Once you have pasted your configuration, this page will automatically update to show the sign up form.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }


  const handleGoogleSignIn = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        router.push('/');
        toast({ title: 'Welcome!', description: 'Your account has been created successfully.' });
      }
    } catch (error: any) {
      let title = "Google Sign-Up Failed";
      let description = "An unexpected error occurred. Please try again.";

      switch (error.code) {
        case 'auth/api-key-not-valid':
          title = "Firebase Configuration Error";
          description = "Your Firebase API Key is not valid. Please go to your Firebase project console, copy your project's web app configuration, and paste it into the `src/firebase/config.ts` file.";
          break;
        case 'auth/popup-closed-by-user':
            description = "The sign-up popup was closed before completing. Please try again.";
            break;
        case 'auth/unauthorized-domain':
        case 'auth/internal-error':
            title = "Firebase Configuration Error";
            description = "Your app's domain is not authorized for Google Sign-In. This is a common issue in development. Go to your Firebase Console > Authentication > Settings > Authorized domains, and add the domain from your browser's URL bar.";
            break;
        default:
            title = "Google Sign-Up Failed";
            description = "Could not sign up with Google. This is almost always a Firebase configuration issue. Please check the following: \n1. Have you replaced the placeholder values in `src/firebase/config.ts`? \n2. Is the Google Sign-In provider enabled in your Firebase Console? \n3. Is your domain authorized in the Firebase Console?";
            break;
      }
      toast({
        variant: "destructive",
        title: title,
        description: description,
      });
      console.error("Google Sign-Up Error:", error);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName || !college || !year) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Please fill out all fields to create an account.",
      });
      return;
    }

    setIsSigningUp(true);
    try {
      const user = await signUpWithEmail(email, password, {
        name: fullName,
        college,
        year: Number(year),
      });
      if (user) {
        router.push('/');
        toast({ title: 'Welcome!', description: 'Your account has been created successfully.' });
      }
    } catch (error: any) {
      let title = "Uh oh! Sign-up failed.";
      let description = "An unexpected error occurred. Please try again.";
      switch (error.code) {
        case 'auth/api-key-not-valid':
          title = "Firebase Configuration Error";
          description = "Your Firebase API Key is not valid. Please go to your Firebase project console, copy your project's web app configuration, and paste it into the `src/firebase/config.ts` file.";
          break;
        case 'auth/email-already-in-use':
          description = "This email address is already in use by another account.";
          break;
        case 'auth/weak-password':
          description = "The password is too weak. Please use a stronger password.";
          break;
        case 'auth/invalid-email':
            description = "The email address is not valid. Please enter a valid email.";
            break;
        default:
          description = "Sign-up failed. This might be due to a configuration issue. Please ensure your Firebase project is set up correctly.";
          break;
      }
      toast({
        variant: "destructive",
        title: title,
        description: description,
      });
      console.error("Email Sign-Up Error:", error);
    } finally {
      setIsSigningUp(false);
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
          <form onSubmit={handleEmailSignUp}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="full-name">Full name</Label>
                <Input 
                  id="full-name" 
                  placeholder="Alex Johnson" 
                  required 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  suppressHydrationWarning
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  suppressHydrationWarning
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="college">College</Label>
                  <Select required value={college} onValueChange={setCollege}>
                      <SelectTrigger suppressHydrationWarning>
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
                  <Select required value={year} onValueChange={setYear}>
                      <SelectTrigger suppressHydrationWarning>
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
                <Input 
                  id="password" 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  suppressHydrationWarning
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSigningUp} suppressHydrationWarning>
                {isSigningUp ? 'Creating Account...' : 'Create an account'}
              </Button>
              <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} type="button" suppressHydrationWarning>
                <GoogleIcon />
                <span className="ml-2">Sign up with Google</span>
              </Button>
            </div>
          </form>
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
