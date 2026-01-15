import Link from 'next/link';
import { notifications, getIconForNotification } from '@/lib/data';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const NotificationsPage = () => {
  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold font-headline mb-6">Notifications</h1>

      <div className="space-y-4">
        {notifications.map(notification => {
          const Icon = getIconForNotification(notification.type);
          const isReminder = notification.type === 'reminder';
          const isSuggestion = notification.type === 'suggestion';
          
          const Wrapper = notification.eventId ? Link : 'div';
          const props = notification.eventId ? { href: `/events/${notification.eventId}` } : {};

          return (
            <Wrapper key={notification.id} {...props}>
              <Card className={cn(
                  "transition-all hover:shadow-md",
                  isReminder && "bg-primary/5 border-primary/20",
                  isSuggestion && "bg-accent/5 border-accent/20"
                )}>
                <CardContent className="p-4 flex items-start gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                    isReminder && "bg-primary/10 text-primary",
                    isSuggestion && "bg-accent/10 text-accent",
                    !isReminder && !isSuggestion && "bg-secondary"
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{notification.message}</p>
                    <p className="text-sm text-muted-foreground mt-1">{notification.time}</p>
                  </div>
                </CardContent>
              </Card>
            </Wrapper>
          );
        })}
      </div>
    </div>
  );
};

export default NotificationsPage;
