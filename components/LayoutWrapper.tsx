'use client';

import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import Footer from './Footer';
import DynamicMarquee from './DynamicMarquee';

// Load route transition lazily so it stays out of the critical bundle.
const PageTransition = dynamic(() => import('./PageTransition'), {
  ssr: false,
});

// Visitor analytics tracker (skips admin routes internally).
const VisitorTracker = dynamic(() => import('./VisitorTracker'), {
  ssr: false,
});

// Christmas theme (auto on/off by date, see lib/christmas.ts).
const ChristmasFestive = dynamic(() => import('./christmas/ChristmasDecor'), { ssr: false });
const ChristmasTop = dynamic(() => import('./christmas/ChristmasDecor').then((m) => m.ChristmasTop), { ssr: false });
const ChristmasFooterDecor = dynamic(() => import('./christmas/ChristmasDecor').then((m) => m.ChristmasFooterDecor), { ssr: false });
// New Year theme (auto on/off by date, see lib/newyear.ts).
const NewYearFestive = dynamic(() => import('./newyear/NewYearDecor'), { ssr: false });
const NewYearFooterDecor = dynamic(() => import('./newyear/NewYearDecor').then((m) => m.NewYearFooterDecor), { ssr: false });

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const isLeadFormRoute = pathname?.startsWith('/wldtps/lead/') || pathname?.startsWith('/weight-loss/Leadform');

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdminRoute && !isLeadFormRoute && <DynamicMarquee />}
      <main className="relative flex-1">
        {!isAdminRoute && !isLeadFormRoute && <ChristmasTop />}
        {children}
      </main>
      {!isAdminRoute && !isLeadFormRoute && <ChristmasFooterDecor />}
      {!isAdminRoute && !isLeadFormRoute && <NewYearFooterDecor />}
      {!isAdminRoute && !isLeadFormRoute && <Footer />}
      {!isAdminRoute && <PageTransition />}
      {!isAdminRoute && <VisitorTracker />}
      {!isAdminRoute && !isLeadFormRoute && <ChristmasFestive />}
      {!isAdminRoute && !isLeadFormRoute && <NewYearFestive />}
    </div>
  );
}
