'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { NavSheet } from '@/components/NavSheet';

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className='z-50 h-navbar fixed top-0 left-0 right-0 p-gutter flex items-center justify-between bg-linear-to-b from-background to-100% to-transparent project-page:max-lg:bg-card project-page:bg-none project-page:lg:pointer-events-none [view-transition-name:site-nav]'>
            <div className='flex items-center z-100 text-white mix-blend-difference project-page:text-foreground project-page:mix-blend-normal project-page:lg:pointer-events-auto'>
                <Link href={"/"} className='inline-flex size-10 items-center'>
                    <Logo className='size-10' />
                </Link>
            </div>

            <div className='project-page:lg:pointer-events-auto'>
                <NavSheet open={menuOpen} onOpenChange={setMenuOpen} />
            </div>
        </nav>
    );
}

export default Navbar;
