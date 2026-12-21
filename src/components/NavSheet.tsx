'use client';

import { motion } from 'motion/react';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { ContactEmail } from '@/components/common/ContactEmail';
import { DitherHover } from '@/components/common/DitherHover';
import { Button } from '@/components/ui/button';
import { ListIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';


const NAV_ITEMS = [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
];


function NavItemText({ text, active }: { text: string; active: boolean }) {
    return (
        <span
            className={cn(
                "flex uppercase transition-colors",
                active
                    ? "text-background"
                    : "text-muted-foreground group-hover:text-foreground"
            )}
            aria-label={text}
        >
            {text}
        </span>
    );
}

function isActivePath(pathname: string, href: string) {
    if (href === '/') {
        return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
}

interface NavSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function NavSheet({ open, onOpenChange }: NavSheetProps) {
    const pathname = usePathname();

    useEffect(() => {
        if (!open) {
            return;
        }

        const previousBodyOverflow = document.body.style.overflow;
        const previousHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousBodyOverflow;
            document.documentElement.style.overflow = previousHtmlOverflow;
        };
    }, [open]);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetTrigger asChild>
                <Button className='font-mono'>
                    MENU
                    <ListIcon data-icon="inline-end" />
                </Button>
            </SheetTrigger>

            <SheetContent
                side="right"
                className="w-[min(100vw,26rem)]"
            >
                {/* Header */}
                <SheetHeader>
                    <SheetTitle>NAVIGATION</SheetTitle>
                </SheetHeader>

                {/* Nav links — top-aligned */}
                <nav className="flex flex-col flex-1">
                    {NAV_ITEMS.map((item, i) => {
                        const active = isActivePath(pathname, item.href);

                        return (
                            <motion.div
                                key={item.href}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.55,
                                    ease: [0.16, 1, 0.3, 1],
                                    delay: 0.12 + i * 0.09,
                                }}
                                className={cn(
                                    'group relative isolate px-card py-cluster',
                                    active && 'bg-foreground'
                                )}
                            >
                                {!active && <DitherHover />}
                                <Link
                                    href={item.href}
                                    onClick={() => onOpenChange(false)}
                                    className="group flex items-center justify-between"
                                    aria-current={active ? 'page' : undefined}
                                >
                                    <span
                                        className="font-display text-6xl leading-none transition-colors"
                                    >
                                        <NavItemText text={item.label} active={active} />
                                    </span>
                                </Link>
                            </motion.div>
                        );
                    })}
                </nav>

                <div className="border-t p-card">
                    <ContactEmail />
                </div>
            </SheetContent>
        </Sheet>
    );
}
