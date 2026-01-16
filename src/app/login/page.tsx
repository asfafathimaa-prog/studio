'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { GoogleIcon } from "@/components/GoogleIcon";
import { signInWithGoogle, signInWithEmail } from "@/firebase/auth/service";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { firebaseConfig } from "@/firebase/config";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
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
              Once you have pasted your configuration, this page will automatically update to show the login form.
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
        toast({ title: 'Welcome!', description: 'You have signed in successfully.' });
      }
    } catch (error: any) {
      let title = "Google Sign-In Failed";
      let description = "An unexpected error occurred. Please try again.";
      
      switch (error.code) {
        case 'auth/api-key-not-valid':
          title = "Firebase Configuration Error";
          description = "Your Firebase API Key is not valid. Please go to your Firebase project console, copy your project's web app configuration, and paste it into the `src/firebase/config.ts` file.";
          break;
        case 'auth/popup-closed-by-user':
          description = "The sign-in popup was closed before completing. Please try again.";
          break;
        case 'auth/unauthorized-domain':
        case 'auth/internal-error':
            title = "Firebase Configuration Error";
            description = "Your app's domain is not authorized for Google Sign-In. This is a common issue in development. Go to your Firebase Console > Authentication > Settings > Authorized domains, and add the domain from your browser's URL bar.";
            break;
        default:
            title = "Google Sign-In Failed";
            description = "Could not sign in with Google. This is almost always a Firebase configuration issue. Please check the following: \n1. Have you replaced the placeholder values in `src/firebase/config.ts`? \n2. Is the Google Sign-In provider enabled in your Firebase Console? \n3. Is your domain authorized in the Firebase Console?";
            break;
      }
       toast({
        variant: "destructive",
        title: title,
        description: description,
      });
      console.error("Google Sign-In Error:", error);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ variant: "destructive", title: "Missing fields", description: "Please enter your email and password." });
      return;
    }
    setIsLoggingIn(true);
    try {
      const user = await signInWithEmail(email, password);
      if (user) {
        router.push('/');
        toast({ title: 'Welcome back!', description: 'You have signed in successfully.' });
      }
    } catch (error: any) {
      let title = "Uh oh! Sign-in failed.";
      let description = "An unexpected error occurred. Please try again.";
      switch (error.code) {
        case 'auth/api-key-not-valid':
          title = "Firebase Configuration Error";
          description = "Your Firebase API Key is not valid. Please go to your Firebase project console, copy your project's web app configuration, and paste it into the `src/firebase/config.ts` file.";
          break;
        case 'auth/invalid-credential':
          description = "Invalid email or password. Please check your credentials and try again.";
          break;
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          description = "Invalid email or password. Please check your credentials and try again.";
          break;
        case 'auth/network-request-failed':
          description = "Could not connect to Firebase. Please check your internet connection.";
          break;
        default:
          description = "Sign-in failed. This could be due to a configuration issue. Please ensure your Firebase project is set up correctly in `src/firebase/config.ts`.";
          break;
      }
      toast({
        variant: "destructive",
        title: title,
        description: description,
      });
      console.error("Email Sign-In Error:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailSignIn}>
            <div className="grid gap-4">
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
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <Link href="#" className="ml-auto inline-block text-sm underline">
                    Forgot your password?
                  </Link>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  suppressHydrationWarning
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoggingIn} suppressHydrationWarning>
                {isLoggingIn ? 'Logging in...' : 'Login'}
              </Button>
              <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} type="button" suppressHydrationWarning>
                  <GoogleIcon />
                  <span className="ml-2">Sign in with Google</span>
              </Button>
            </div>
          </form>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
