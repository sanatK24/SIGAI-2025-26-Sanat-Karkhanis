"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { usePathname } from 'next/navigation';
import MobileMenu from './MobileMenu';
import TabletNavbar from './TabletNavbar';
import { navItems, NEURAL_NEXUS_HREF, normalizePath } from './nav-config';

interface HeaderProps {
  disableCompact?: boolean;
}

const Header: React.FC<HeaderProps> = ({ disableCompact = false }) => {
  const navRef = useRef<HTMLDivElement>(null);
  const pathname = normalizePath(usePathname() || '/');
  const isEventPage = pathname.startsWith('/event');
  const [isScrolledDown, setIsScrolledDown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCapsuleHovered, setIsCapsuleHovered] = useState(false);
  const [isCapsuleVisible, setIsCapsuleVisible] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Simple scroll threshold handler
  useEffect(() => {
    // If compact mode is disabled, don't set up scroll listener
    if (disableCompact) {
      setIsScrolledDown(false);
      return;
    }

    let ticking = false;
    let lastScrollY = window.scrollY;
    
    const updateScrollState = () => {
      const currentScrollY = window.scrollY;
      // Only update state if scroll position has changed significantly
      if (Math.abs(currentScrollY - lastScrollY) > 5) {
        const shouldBeCompact = currentScrollY > 80;
        setIsScrolledDown(shouldBeCompact);
        lastScrollY = currentScrollY;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    };

    // Initial check
    updateScrollState();
    
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [disableCompact]);

  // Set CSS variable for header height (body padding). Only the expanded header is
  // measured, so the page doesn't jump when the header shrinks into the capsule.
  useEffect(() => {
    if (isScrolledDown) return;
    const updateHeight = () => {
      // Whichever header (mobile/desktop or tablet) is currently displayed
      const heights = ['site-header', 'site-header-tablet'].map(
        (id) => document.getElementById(id)?.offsetHeight || 0
      );
      const height = Math.max(...heights) || 80;
      document.documentElement.style.setProperty("--header-height", `${height}px`);
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [isScrolledDown, disableCompact]);

  // Capsule visibility based on scroll direction
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const updateCapsuleState = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY === 0) {
        setIsCapsuleVisible(false); // Hide capsule header when scrolled to the top
      } else if (currentScrollY < lastScrollY && Math.abs(currentScrollY - lastScrollY) > 5) {
        setIsCapsuleVisible(true); // Show capsule header on significant scroll up
      } else if (currentScrollY > lastScrollY && Math.abs(currentScrollY - lastScrollY) > 5) {
        setIsCapsuleVisible(false); // Hide capsule header on significant scroll down
      }

      lastScrollY = currentScrollY;
    };

    const onScroll = () => {
      window.requestAnimationFrame(updateCapsuleState);
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tablet widths (768px–1359px) get their own navbar. Switching with CSS instead of
  // JS avoids rendering the desktop header first and swapping it after hydration.
  return (
    <div className="relative">
      <div className="hidden md:max-[1359px]:block">
        <TabletNavbar />
      </div>
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        navItems={navItems}
      />
      <header
        ref={headerRef}
        id="site-header"
        className={`fixed top-0 left-0 right-0 z-[100] md:max-[1359px]:hidden transition-all duration-300 ease-in-out ${
          !disableCompact && isScrolledDown ? "py-2" : "py-3"
        } px-4 sm:px-6 md:px-8 ${
          !disableCompact && isScrolledDown ? 'bg-transparent' : 'bg-black/20 backdrop-blur-md'
        }`}
        style={{
          transform: !disableCompact && isScrolledDown ? 'translateY(0)' : 'none',
          transitionProperty: 'transform, padding, background-color',
        }}
      >
        <div
          className={`flex items-center transition-all duration-300 ease-in-out ${
            isScrolledDown 
              ? `mx-auto rounded-full bg-black border border-white/10 shadow-lg ${
                  isCapsuleVisible 
                    ? "max-w-6xl gap-6 py-2 px-6" 
                    : "max-w-fit gap-3 py-2 px-4"
                }`
              : "w-full px-2 sm:px-4 md:px-6 lg:px-8 xl:px-6 2xl:px-16"
          }`}
        >
          <div className="flex items-center justify-between flex-1 min-w-0 max-w-[1400px] mx-auto">
          <div className="flex items-center flex-1">
              {/* Mobile Header: hamburger left, logo right */}
              <div className="md:hidden w-full flex items-center justify-between">
                <button
                  type="button"
                  className="p-2 rounded-md text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 transition-colors"
                  onClick={toggleMobileMenu}
                  aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={isMobileMenuOpen}
                >
                  {isMobileMenuOpen ? (
                    <X className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Menu className="h-6 w-6" aria-hidden="true" />
                  )}
                </button>
                <Link
                  href="/"
                  aria-label="Company Logo"
                  className="flex-shrink-0"
                >
                  <Image
                    src="https://res.cloudinary.com/dkqlmsxtg/image/upload/v1767465246/sigai-logo_bjlgul.webp"
                    alt="RAIT ACM SIGAI Student Chapter Logo"
                    width={40}
                    height={40}
                    className="w-auto h-12"
                    priority
                  />
                </Link>
              </div>
              {/* Desktop Logo (with text) */}
              <div className="hidden md:flex items-center gap-3 ml-4 md:ml-6">
                <Link
                  href="/"
                  aria-label="Company Logo"
                  className="flex-shrink-0"
                >
                  <div className={`flex items-center gap-3 ${
                    isScrolledDown ? "h-12" : "h-16"
                  } transition-all duration-300`}>
                    <Image
                      src="https://res.cloudinary.com/dkqlmsxtg/image/upload/v1767465246/sigai-logo_bjlgul.webp"
                      alt="RAIT ACM SIGAI Student Chapter Logo"
                      width={40}
                      height={40}
                      className={`w-auto transition-all duration-300 ${
                        isScrolledDown ? "h-8" : "h-10"
                      }`}
                      priority
                    />
                    <span className="text-white font-semibold text-sm md:text-base lg:text-lg transition-all duration-300 whitespace-nowrap">
                      RAIT ACM SIGAI Student Chapter
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
          {/* Desktop Navigation and CTA - Hidden on mobile */}
          <div
            ref={navRef}
            className={`hidden md:flex items-center flex-shrink-0 transition-all duration-300 ${
              !disableCompact && isScrolledDown
                ? 'ml-6'
                : 'ml-6 2xl:ml-16'
            } ${
              !disableCompact && isScrolledDown && !isCapsuleHovered ? 'gap-0' : 'gap-3'
            }`}
            onMouseEnter={() => isScrolledDown && setIsCapsuleHovered(true)}
          >
            {/* Desktop Navigation - Hidden in capsule mode unless hovered */}
            <nav
              className={`flex items-center transition-all duration-300 ${
                !disableCompact && isScrolledDown
                  ? isCapsuleVisible
                    ? "opacity-100 max-w-2xl gap-3"
                    : "opacity-0 max-w-0 w-0 pointer-events-none overflow-hidden"
                  : "opacity-100 gap-3"
              }`}
            >
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (pathname.startsWith("/event") && item.href === "/events");

                if (item.subItems) {
                  return (
                    <div key={item.name} className="relative group">
                      <button
                        type="button"
                        aria-haspopup="true"
                        className={`text-white/90 font-medium rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-1 ${
                          isScrolledDown
                            ? "text-xs px-2 py-1 hover:bg-white/10"
                            : `text-sm px-3 py-1.5 backdrop-blur-xl border shadow-lg ${
                                isActive
                                  ? "bg-white/20 border-white/30 shadow-black/20"
                                  : "hover:bg-white/10 border-white/20 shadow-black/10"
                              }`
                        }`}
                      >
                        {item.name}
                      </button>
                      <div className="absolute right-0 pt-2 z-50 invisible group-hover:visible group-focus-within:visible">
                        <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg overflow-hidden min-w-[220px] transform origin-top transition-all duration-200 scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100">
                          <div className="py-1">
                            {item.subItems.map((subItem) => (
                              <a
                                key={subItem.name}
                                href={subItem.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block px-4 py-2.5 text-sm text-gray-800 hover:bg-gray-100 transition-colors duration-200"
                              >
                                {subItem.name}
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`text-white/90 font-medium rounded-full transition-all duration-500 whitespace-nowrap ${
                      isScrolledDown
                        ? "text-sm px-2.5 py-1.25 hover:bg-white/10"
                        : `text-base px-3.5 py-1.75 mx-0.5 backdrop-blur-xl border shadow-lg ${
                            isActive
                              ? "bg-white/20 border-white/30 shadow-black/20"
                              : "hover:bg-white/10 border-white/20 shadow-black/10"
                          }`
                    }`}
                    scroll={!item.href.startsWith("/#")}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop CTA */}
            <div className="flex-shrink-0 flex items-center gap-2">
              {/* Neural Nexus CTA */}
              {isScrolledDown ? (
                <div className="moving-border-container">
                  <a
                    href={NEURAL_NEXUS_HREF}
                    className="flex items-center justify-center text-white font-medium rounded-full p-2.5 transition-all duration-300"
                    title="Neural Nexus"
                    aria-label="Neural Nexus"
                  >
                    <ArrowUpRight size={18} strokeWidth={2.5} />
                  </a>
                </div>
              ) : (
                <div className="moving-border-container">
                  <a
                    href={NEURAL_NEXUS_HREF}
                    className="flex items-center gap-2.5 rounded-full pl-6 pr-2 py-2 transition-all duration-300"
                  >
                    <Image
                      src="https://res.cloudinary.com/dkqlmsxtg/image/upload/v1767164508/Group_39869_ywmxcx.png"
                      alt="Neural Nexus"
                      width={120}
                      height={32}
                      className="h-8 w-auto object-contain"
                      priority
                    />
                    <span className="bg-purple-600 rounded-full p-1.5 flex items-center justify-center">
                      <ArrowUpRight size={16} strokeWidth={2.5} className="text-white" />
                    </span>
                  </a>
                </div>
              )}

              {/* Events CTA */}
              {isEventPage ? (
                <Link
                  href="/"
                  className="flex items-center gap-2.5 bg-white/90 text-black font-medium rounded-full px-6 py-2 text-base transition-all duration-300 flex-shrink-0 hover:bg-white/100 backdrop-blur-xl border border-white/30 shadow-lg shadow-black/10 hover:shadow-black/20"
                >
                  Back to Home
                </Link>
              ) : (
                <Link
                  href="/events"
                  className="flex items-center gap-2.5 bg-white/90 text-black font-medium rounded-full pl-6 pr-2 py-2 text-base transition-all duration-300 flex-shrink-0 hover:bg-white/100 backdrop-blur-xl border border-white/30 shadow-lg shadow-black/10 hover:shadow-black/20"
                >
                  Events
                  <span className="bg-gradient-to-br from-blue-600 to-indigo-500 rounded-full p-1.5 flex items-center justify-center backdrop-blur-md">
                    <ArrowUpRight size={16} strokeWidth={2.5} className="text-white" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};

export default Header;