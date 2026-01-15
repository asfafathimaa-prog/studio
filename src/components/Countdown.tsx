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
  };

  if (difference > 0) {
    timeLeft = {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
    };
  }

  return timeLeft;
};

export default function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [targetDate]);
  
  const { days, hours, minutes } = timeLeft;
  
  if (days === 0 && hours === 0 && minutes === 0) {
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
