'use client';

import React, { useState/*, useRef, useEffect*/ } from 'react';
import Link from 'next/link';
// import { motion } from 'motion/react';
import { Logo } from '@/components/common/Logo';
import { NavSheet } from '@/components/NavSheet';

const Navbar = () => {
    // const containerRef = useRef<HTMLDivElement>(null);
    // const [showLogo, setShowLogo] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // useEffect(() => {
    //     const handleUpdate = () => {
    //         const isScrolled = window.scrollY > 42;
    //         const isMobile = window.innerWidth < 768;
    //         setShowLogo(isScrolled || isMobile);
    //     };
    //
    //     handleUpdate();
    //     window.addEventListener('scroll', handleUpdate);
    //     window.addEventListener('resize', handleUpdate);
    //     return () => {
    //         window.removeEventListener('scroll', handleUpdate);
    //         window.removeEventListener('resize', handleUpdate);
    //     };
    // }, []);

    return (
        <nav className='z-50 h-navbar fixed top-0 left-0 right-0 p-gutter flex items-center justify-between bg-linear-to-b from-background to-100% to-transparent project-page:max-lg:bg-card project-page:bg-none project-page:lg:pointer-events-none project-page:lg:*:pointer-events-auto [view-transition-name:site-nav]'>
            <div /*ref={containerRef}*/ className='flex items-center z-100 text-white mix-blend-difference project-page:text-foreground project-page:mix-blend-normal'>
                {/* Name — commented out, restore with scroll crossfade logic above
                <motion.h1
                    animate={{
                        y: showLogo ? -15 : 0,
                        opacity: showLogo ? 0 : 1,
                        filter: showLogo ? 'blur(10px)' : 'blur(0px)',
                    }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className={`col-start-1 row-start-1 w-fit text-2xl font-extrabold opacity-100 tracking-tight -translate-y-1 mix-blend-difference text-white font-display ${showLogo ? 'pointer-events-none' : 'pointer-events-auto'}`}
                >
                    <Link href={"/"} className='inline-flex'>
                        felix ha
                    </Link>
                </motion.h1>
                */}

                {/* Logo */}
                {/* <motion.div
                    animate={{
                        y: showLogo ? 0 : -15,
                        opacity: showLogo ? 1 : 0,
                        filter: showLogo ? 'blur(0px)' : 'blur(8px)',
                    }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className={`col-start-1 row-start-1 justify-self-start w-fit opacity-0 relative ${showLogo ? 'pointer-events-auto' : 'pointer-events-none'}`}
                > */}
                <Link href={"/"} className='inline-flex size-10 items-center'>
                    <Logo className='size-10' />
                </Link>
                {/* </motion.div> */}
            </div>

            <NavSheet open={menuOpen} onOpenChange={setMenuOpen} />
        </nav>
    );
}

export default Navbar;
