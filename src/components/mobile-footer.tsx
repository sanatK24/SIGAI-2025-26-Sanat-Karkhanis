"use client";

import React from 'react';
import Link from 'next/link';
import { Home, Image as ImageIcon, Users, Mail, Info, Calendar } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { normalizePath } from './nav-config';

const MobileFooter = () => {
  const pathname = normalizePath(usePathname() || '/');
  // Helper to match route for active state (exact for root, startsWith for others)
  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  return (
    <nav aria-label="Primary" className="fixed bottom-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-t border-white/10 md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center py-2 px-2">
        <NavLink href="/" icon={Home} label="Home" isActive={isActive('/')} />
        <NavLink href="/about" icon={Info} label="About" isActive={isActive('/about')} />
        <NavLink href="/events" icon={Calendar} label="Events" isActive={isActive('/events')} />
        <NavLink href="/gallery" icon={ImageIcon} label="Gallery" isActive={isActive('/gallery')} />
        <NavLink href="/team" icon={Users} label="Team" isActive={isActive('/team')} />
        <NavLink href="/contact" icon={Mail} label="Contact" isActive={isActive('/contact')} />
      </div>
    </nav>
  );
};

const NavLink = ({ href, icon: Icon, label, isActive }: { href: string; icon: any; label: string; isActive: boolean }) => (
  <Link 
    href={href}
    aria-current={isActive ? 'page' : undefined}
    className={`flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}`}
  >
    <Icon className="h-5 w-5" aria-hidden="true" />
    <span className="text-xs mt-1">{label}</span>
  </Link>
);

export default MobileFooter;
