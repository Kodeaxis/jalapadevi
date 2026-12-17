import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { SiteConfig } from '../types/catalog';
import { buildWhatsAppUrl, formatTelHref } from '../data/siteConfig';

interface FooterProps {
  config: SiteConfig;
  onOpenAdmin: () => void;
  onOpenServices?: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  config,
  onOpenAdmin,
  onOpenServices,
  onNavigateSection,
}) => {
  const whatsappHref = buildWhatsAppUrl(
    config.whatsappNumber,
    'Hello Jalapadevi Water Solution Center, I would like to inquire about your solar water heaters, water purifiers, and maintenance services.'
  );

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (!onNavigateSection) return;
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <footer className="bg-[#0A261B] text-white border-t border-[#18513A]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-3 min-w-0">
            <a
              href="#home"
              onClick={(e) => handleLink(e, 'home')}
              aria-label={config.businessName}
              className="inline-block bg-white rounded-md px-3.5 py-2 border border-white/15"
            >
              <img
                src="/assets/aistudio/image_825bf85c.png"
                alt={config.businessName}
                className="h-16 sm:h-[72px] w-auto object-contain"
              />
            </a>
            <p className="text-xs text-white/75">{config.nepaliName}</p>
            <p className="text-sm text-white/80 leading-relaxed max-w-md">
              Complete sales, installation, cleaning, servicing, maintenance, repair, and
              replacement for solar water heaters, water purifiers, treatment plants, and chimneys
              across Kathmandu Valley, Nepal.
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <a
                href={formatTelHref(config.primaryCallNumber)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#D96B1B] hover:bg-[#C85A10] text-white rounded transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call {config.primaryCallNumber}</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#18513A] hover:bg-[#226B4D] text-white border border-white/15 rounded transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <a
                  href="#home"
                  onClick={(e) => handleLink(e, 'home')}
                  className="hover:text-white hover:underline"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  onClick={(e) => {
                    if (onOpenServices) {
                      e.preventDefault();
                      onOpenServices();
                    }
                  }}
                  className="hover:text-white hover:underline"
                >
                  Services &amp; Maintenance
                </a>
              </li>
              <li>
                <a
                  href="#solar-water-heaters"
                  onClick={(e) => handleLink(e, 'solar-water-heaters')}
                  className="hover:text-white hover:underline"
                >
                  Solar Water Heaters
                </a>
              </li>
              <li>
                <a
                  href="#products"
                  onClick={(e) => handleLink(e, 'products')}
                  className="hover:text-white hover:underline"
                >
                  Full Product Catalog
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => handleLink(e, 'about')}
                  className="hover:text-white hover:underline"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => handleLink(e, 'faq')}
                  className="hover:text-white hover:underline"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleLink(e, 'contact')}
                  className="hover:text-white hover:underline"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm text-white/85 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Showrooms &amp; Contact
            </h3>
            {config.branches.map((branch) => {
              const allNumbers = [...branch.phones, ...(branch.mobiles || [])].join(', ');
              return (
                <p key={branch.id} className="break-words">
                  <strong>{branch.name}:</strong>{' '}
                  {branch.address.replace(', Nepal', '')}
                  {allNumbers ? ` · ${allNumbers}` : ''}
                </p>
              );
            })}
            <p className="break-all">
              <strong>Email:</strong>{' '}
              <a href={`mailto:${config.email}`} className="hover:underline">
                {config.email}
              </a>
            </p>
            <p className="text-xs text-white/70">
              <span>Catalog Website:</span>{' '}
              <span className="font-mono">{config.websitePrinted}</span>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
          <p>
            <span>&copy; {new Date().getFullYear()}</span>{' '}
            <span>{config.businessName}.</span>{' '}
            <span>All rights reserved.</span>
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-white/85 hover:text-white underline underline-offset-4 cursor-pointer py-1"
          >
            Account &amp; Admin Portal
          </button>
        </div>
      </div>
    </footer>
  );
};

interface FloatingActionsProps {
  config: SiteConfig;
}

export const FloatingActions: React.FC<FloatingActionsProps> = () => {
  return null;
};
