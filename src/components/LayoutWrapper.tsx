"use client";

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Header from './header';
import MobileFooter from './mobile-footer';
import FooterSection from './sections/footer-section';
import ScrollToTop from './ScrollToTop';
import { normalizePath } from './nav-config';

type LayoutWrapperProps = {
  children: ReactNode;
};

const LayoutWrapper = ({ children }: LayoutWrapperProps) => {
  const pathname = normalizePath(usePathname() || '/');

  // Show header but hide footer on latest-issue page
  const isLatestIssuePage = pathname === "/latest-issue";
  const hideFooter = isLatestIssuePage;

  return (
    // Bottom padding keeps the last content (the footer) clear of the fixed mobile nav
    <div className={`min-h-screen flex flex-col relative ${hideFooter ? '' : 'pb-16 md:pb-0'}`}>
      <Header />
      {/* Pages render their own <main>, so this wrapper is a plain div */}
      <div className="flex-1">
        {children}
      </div>
      {/* Always show FooterSection except on /latest-issue */}
      {!hideFooter && <>
        <MobileFooter />
        <FooterSection />
      </>}
      <ScrollToTop />
    </div>
  );
};

export default LayoutWrapper;
