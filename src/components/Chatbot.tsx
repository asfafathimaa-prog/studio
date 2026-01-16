'use client';

import { useState, useRef, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare, Send, Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser, useCollection } from '@/firebase';
import { askChatbot } from '@/ai/flows/chat-flow';
import type { ChatMessage, Event } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

const TypingIndicator = () => (
  <div className="flex items-center space-x-1 p-3">
    <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"></div>
  </div>
);

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'bot',
      content: 'Hi there! I\'m Pulse, your friendly event assistant. How can I help you find an event today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { user } = useUser();
  // Fetch events for everyone, not just logged-in users, so the chatbot can answer questions for guests.
  const { data: events, loading: eventsLoading } = useCollection<Event>('events');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to the bottom whenever messages change
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const eventContext = events
        ?.filter(event => (event.datetime as Timestamp).toDate() > new Date() && event.status === 'published')
        .map(event => ({
            id: event.id,
            name: event.name,
            category: event.category,
            description: event.description.substring(0, 100), // Keep it brief
            datetime: (event.datetime as Timestamp).toDate().toISOString(),
            venue: event.venue,
        })) || [];
        
      const userProfileContext = user?.profile ? {
          name: user.profile.name || undefined,
          interests: user.profile.interests || undefined,
          year: user.profile.year || undefined,
          eventsRegistered: user.profile.eventsRegistered || undefined,
      } : undefined;

      const res = await askChatbot({
        query: input,
        userProfile: userProfileContext,
        events: eventContext,
      });

      const botMessage: ChatMessage = { id: `bot-${Date.now()}`, role: 'bot', content: res.response };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot error:", error);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'bot',
        content: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50"
          size="icon"
        >
          <MessageSquare className="h-8 w-8" />
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>CampusPulse AI</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
           <div className="p-4 space-y-4">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={cn(
                            'flex items-start gap-3',
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                        )}
                        >
                        {message.role === 'bot' && (
                            <Avatar className="w-8 h-8 border-2 border-primary">
                                <AvatarFallback><Bot size={20}/></AvatarFallback>
                            </Avatar>
                        )}
                        <div
                            className={cn(
                            'max-w-xs rounded-lg px-4 py-2 text-sm whitespace-pre-line',
                            message.role === 'user'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            )}
                        >
                            {message.content}
                        </div>
                        {message.role === 'user' && (
                           <Avatar className="w-8 h-8">
                                <AvatarImage src={user?.photoURL || ''} />
                                <AvatarFallback><User size={20}/></AvatarFallback>
                            </Avatar>
                        )}
                    </div>
                ))}
                {isLoading && <TypingIndicator />}
           </div>
        </ScrollArea>
        <div className="p-4 border-t bg-background">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about events..."
              className="flex-1"
              disabled={isLoading || eventsLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || eventsLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
