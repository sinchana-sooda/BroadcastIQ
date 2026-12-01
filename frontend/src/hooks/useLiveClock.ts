import { useState, useEffect } from 'react';

export interface StudioClock {
  utcTime: string;
  localTime: string;
  utcDate: string;
  istTime: string;
  istDate: string;
}

export function useLiveClock(): StudioClock {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDigits = (n: number) => n.toString().padStart(2, '0');

  // UTC
  const utcHours = formatDigits(now.getUTCHours());
  const utcMinutes = formatDigits(now.getUTCMinutes());
  const utcSeconds = formatDigits(now.getUTCSeconds());
  const utcTime = `${utcHours}:${utcMinutes}:${utcSeconds}`;
  const utcDate = now.toUTCString().slice(0, 16);

  // Local
  const localHours = formatDigits(now.getHours());
  const localMinutes = formatDigits(now.getMinutes());
  const localSeconds = formatDigits(now.getSeconds());
  const localTime = `${localHours}:${localMinutes}:${localSeconds}`;

  // IST (Asia/Kolkata UTC+5:30)
  const istTimeString = now.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
  });
  const istDateString = now.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return {
    utcTime,
    localTime,
    utcDate,
    istTime: istTimeString,
    istDate: istDateString,
  };
}
