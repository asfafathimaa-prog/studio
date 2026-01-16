'use client';

import { useState, useEffect } from 'react';

type CountdownProps = {
  targetDate: Date;
};

const calculateTimeLeft = (targetDate: Date) => {
  const difference = +targetDate - +new Date();
  let timeLeft = {
    days: 0,
    hours: 0,
    minutes: 0,
    total: difference,
  };

  if (difference > 0) {
    timeLeft = {
      ...timeLeft,
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
    };
  }

  return timeLeft;
};

export default function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<ReturnType<typeof calculateTimeLeft> | null>(null);

  useEffect(() => {
    // This effect runs only on the client, after the initial render.
    // This avoids a mismatch between server and client.
    const updateCountdown = () => {
        setTimeLeft(calculateTimeLeft(targetDate));
    };
    
    updateCountdown(); // Set the initial time on the client
    
    const timer = setInterval(updateCountdown, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [targetDate]);
  
  if (timeLeft === null) {
    // On the server, and on the initial client render, we render nothing.
    // This prevents the hydration error.
    return null;
  }
  
  const { days, hours, minutes, total } = timeLeft;
  
  if (total <= 0) {
    return <span className="text-sm font-semibold text-destructive">Happening now</span>;
  }

  return (
    <div className="text-sm font-semibold text-primary">
      {days > 0 && `${days}d `}
      {hours > 0 && `${hours}h `}
      {minutes > 0 && `${minutes}m `}
      left
    </div>
  );
}
