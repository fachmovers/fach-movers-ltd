import { useState } from 'react';
import { Lock, Menu, ShieldCheck, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { isAdminUser } from '../lib/movingService';

interface NavbarProps {
  currentPath: string;
  user: User | null;
  onNavigatePath: (path: string) => void;
}

export function Navbar({ currentPath, user, onNavigatePath }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMobileOpen(false);
    onNavigatePath(path);
  };

  const isServicesActive = currentPath.startsWith('/services');
  const isPricingActive = currentPath === '/pricing' || currentPath === '/quote';
  const isBlogActive = currentPath.startsWith('/blog');
  const isDashboardActive = currentPath === '/dashboard';
  const isAdminActive = currentPath === '/admin';
  const isAdmin = isAdminUser(user);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official Brand Logo */}
        <button
          type="button"
          onClick={() => go('/')}
          aria-label="Fach Movers & Logistics Ltd Home"
          className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#102A5C] rounded"
        >
          <img
            src="/assets/web/fach-logo.webp"
            alt="Fach Movers & Logistics Ltd"
            width={160}
            height={80}
            fetchPriority="high"
            decoding="async"
            className="h-11 w-auto object-contain"
          />
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => go('/services')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              isServicesActive
                ? 'text-[#102A5C] font-semibold border-[#FFB400]'
                : 'border-transparent hover:text-[#102A5C] hover:border-slate-300'
            }`}
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => go('/pricing')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              isPricingActive
                ? 'text-[#102A5C] font-semibold border-[#FFB400]'
                : 'border-transparent hover:text-[#102A5C] hover:border-slate-300'
            }`}
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => go('/blog')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              isBlogActive
                ? 'text-[#102A5C] font-semibold border-[#FFB400]'
                : 'border-transparent hover:text-[#102A5C] hover:border-slate-300'
            }`}
          >
            Guides
          </button>
          <button
            type="button"
            onClick={() => go('/dashboard')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              isDashboardActive
                ? 'text-[#102A5C] font-semibold border-[#FFB400]'
                : 'border-transparent hover:text-[#102A5C] hover:border-slate-300'
            }`}
          >
            {user ? 'Customer Dashboard' : 'Dashboard'}
          </button>
        </nav>

        {/* Zone 3: Admin Login + Primary Book CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => go('/admin')}
            className={`hidden sm:inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A5C] ${
              isAdminActive
                ? 'bg-[#102A5C] text-white border-[#102A5C]'
                : 'text-[#102A5C] border-slate-300 hover:border-[#102A5C] hover:bg-slate-50'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {isAdmin ? 'Admin Portal' : 'Admin Login'}
          </button>
          <button
            type="button"
            onClick={() => go('/book')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A5C]"
          >
            Book a Move
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => go('/services')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => go('/pricing')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Pricing & Quote
          </button>
          <button
            type="button"
            onClick={() => go('/blog')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Relocation Guides
          </button>
          <button
            type="button"
            onClick={() => go('/dashboard')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            {user ? 'Customer Dashboard' : 'Dashboard'}
          </button>
          <button
            type="button"
            onClick={() => go('/admin')}
            className="flex items-center gap-2 w-full text-left px-3 py-2.5 text-sm font-semibold text-[#102A5C] hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {isAdmin ? 'Admin Portal' : 'Admin Login'}
          </button>
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => go('/book')}
              className="w-full px-4 py-3 text-sm font-semibold text-[#0B1426] bg-[#FFB400] rounded-lg hover:bg-[#FFC233] transition-colors cursor-pointer"
            >
              Book a Move
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
