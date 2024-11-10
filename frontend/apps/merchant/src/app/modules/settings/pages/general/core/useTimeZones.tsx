import { useState, useEffect } from 'react';
import moment from 'moment-timezone';

interface TimeZone {
  label: string;
  value: string;
}

const useTimeZones = (): TimeZone[] => {
  const [timeZones, setTimeZones] = useState<TimeZone[]>([]);

  useEffect(() => {
    const zones = moment.tz.names().map((zone) => {
      const offset = moment.tz(zone).utcOffset();
      const hours = Math.floor(offset / 60);
      const minutes = Math.abs(offset % 60);
      const label = `${zone} ${hours > 0 ? '+' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}`;
      return { label, value: zone };
    });
    setTimeZones(zones);
  }, []);

  return timeZones;
};

export default useTimeZones;
