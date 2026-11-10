import { useState, useEffect } from 'react';

export interface StudioClock {
  utcTime: string;
  localTime: string;
  utcDate: string;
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

  const utcHours = formatDigits(now.getUTCHours());
  const utcMinutes = formatDigits(now.getUTCMinutes());
  const utcSeconds = formatDigits(now.getUTCSeconds());
  const utcTime = `${utcHours}:${utcMinutes}:${utcSeconds}`;

  const localHours = formatDigits(now.getHours());
  const localMinutes = formatDigits(now.getMinutes());
  const localSeconds = formatDigits(now.getSeconds());
  const localTime = `${localHours}:${localMinutes}:${localSeconds}`;

  const utcDate = now.toUTCString().slice(0, 16);

  return { utcTime, localTime, utcDate };
}
