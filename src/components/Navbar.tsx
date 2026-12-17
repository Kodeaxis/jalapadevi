import React, { useState } from 'react';
import { Menu, X, User as UserIcon, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  businessName: string;
  isSignedIn: boolean;
  isVerifiedAdmin: boolean;
  userLabel?: string;
  activeView?: 'site' | 'services';
  onRequestQuote: () => void;
  onOpenServices: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { label: 'Home', sectionId: 'home', href: '#home' },
  { label: 'Services', sectionId: 'services-page', href: '#services' },
  { label: 'Products', sectionId: 'products', href: '#products' },
  { label: 'About', sectionId: 'about', href: '#about' },
  { label: 'FAQ', sectionId: 'faq', href: '#faq' },
  { label: 'Contact', sectionId: 'contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  businessName,
  isSignedIn,
  isVerifiedAdmin,
  userLabel,
  activeView = 'site',
  onRequestQuote,
  onOpenServices,
  onNavigateSection,
  onOpenAuth,
  onOpenAdmin,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    if (sectionId === 'services-page') {
      onOpenServices();
    } else {
      onNavigateSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE3DE]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 md:h-[76px] flex items-center justify-between gap-2 sm:gap-5">
        {/* Zone 1: Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home')}
          aria-label={businessName}
          className="inline-flex items-center shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#113D2B]"
        >
          <img
            src="/assets/aistudio/image_825bf85c.png"
            alt={businessName}
            className="h-12 sm:h-[54px] md:h-[60px] w-auto object-contain"
          />
        </a>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const isCurrentServices =
              link.sectionId === 'services-page' && activeView === 'services';
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.sectionId)}
                className={`text-[14px] font-medium hover:text-[#113D2B] hover:underline underline-offset-[6px] decoration-[#D96B1B] decoration-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#113D2B] ${
                  isCurrentServices
                    ? 'text-[#113D2B] font-semibold underline'
                    : 'text-[#36423B]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Actions + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isVerifiedAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold text-[#113D2B] bg-[#F1F6F3] hover:bg-[#E1ECE5] border border-[#DCE3DE] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#113D2B]" aria-hidden="true" />
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAuth}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold text-[#36423B] hover:text-[#113D2B] border border-[#DCE3DE] hover:border-[#113D2B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[96px] truncate">
              {isSignedIn ? userLabel || 'Account' : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRequestQuote}
            className="hidden sm:inline-flex items-center justify-center px-4 lg:px-5 py-2.5 text-[13px] font-semibold tracking-wide text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B1B]"
          >
            Request Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#113D2B] hover:bg-[#F1F6F3] rounded transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#DCE3DE] px-4 py-4 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.sectionId)}
                className="px-3 py-2.5 text-sm font-medium text-[#141A16] hover:bg-[#F1F6F3] hover:text-[#113D2B] rounded transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#solar-water-heaters"
              onClick={(e) => handleNavClick(e, 'solar-water-heaters')}
              className="px-3 py-2.5 text-sm font-medium text-[#141A16] hover:bg-[#F1F6F3] hover:text-[#113D2B] rounded transition-colors"
            >
              Solar Water Heaters
            </a>
          </nav>
          <div className="pt-2 border-t border-[#DCE3DE] space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth();
                }}
                className="flex-1 py-2 px-3 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] border border-[#DCE3DE] rounded cursor-pointer"
              >
                {isSignedIn ? 'My Account' : 'Sign In / Sign Up'}
              </button>
              {isVerifiedAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAdmin();
                  }}
                  className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#113D2B] rounded cursor-pointer"
                >
                  Admin Dashboard
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestQuote();
              }}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors cursor-pointer"
            >
              Request Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
