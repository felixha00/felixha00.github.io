'use client';
import { useLayoutEffect, useState } from 'react';
import { place } from '@/config/place';
import { clockIn } from '@/lib/local-time';
import { SlidingNumber } from './motion-primitives/SlidingNumber';

export function Clock() {
    // 1. Initialize with null or 0 to avoid server/client mismatch (Hydration error)
    const [time, setTime] = useState<{ h: number; m: number; s: number } | null>(null);

    // Before the first paint, so the placeholder never shows when the clock mounts in the browser.
    useLayoutEffect(() => {
        const updateTime = () => {
            setTime(clockIn(place.timeZone, new Date()));
        };

        // Run immediately on mount
        updateTime();

        // Set interval
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    // Prevent rendering until the client has calculated the correct time
    if (!time) return <div className="flex font-display text-transparent">00:00:00</div>;

    return (
        <div className='flex items-center gap-0 font-display'>
            <SlidingNumber value={time.h} padStart={true} />
            <span className='text-muted-foreground'>:</span>
            <SlidingNumber value={time.m} padStart={true} />
            <span className='text-muted-foreground'>:</span>
            <SlidingNumber value={time.s} padStart={true} />
        </div>
    );
}
