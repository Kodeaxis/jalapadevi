import React from 'react';
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  MapPin,
  Mail,
  Clock,
  ExternalLink,
  Wrench,
} from 'lucide-react';
import { SiteConfig } from '../types/catalog';
import { ServiceItem } from '../data/servicesData';
import { buildWhatsAppUrl, formatTelHref } from '../data/siteConfig';
import { ServicesSection } from './ServicesSection';

interface ServicesPageProps {
  config: SiteConfig;
  onBookService: (service: ServiceItem | null) => void;
  onBackToHome: () => void;
  onExploreProducts: () => void;
}

const SERVICE_WORKFLOW = [
  {
    num: '01',
    title: 'Request & System Details',
    body: 'Submit your equipment type, location in the Kathmandu Valley, and issue through our Book a Service form or directly via WhatsApp.',
  },
  {
    num: '02',
    title: 'Branch Coordination & Inspection',
    body: 'Our Sanogaucharan, Guwarko, or Kalanki team confirms the visit schedule and inspects filters, solar vacuum tubes, tanks, or motors.',
  },
  {
    num: '03',
    title: 'Cleaning, Repair or Replacement',
    body: 'Technicians perform cleaning, part or cartridge replacement, leakage repair, or system upgrades tailored to your site.',
  },
];

export const ServicesPage: React.FC<ServicesPageProps> = ({
  config,
  onBookService,
  onBackToHome,
  onExploreProducts,
}) => {
  const whatsappHref = buildWhatsAppUrl(
    config.whatsappNumber,
    'Hello Jalapadevi Water Solution Center, I would like to schedule a service or maintenance visit.'
  );

  return (
    <div className="bg-[#F8F9F7]">
      {/* Top Page Breadcrumb & Quick Actions */}
      <div className="bg-white border-b border-[#DCE3DE]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#113D2B] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Home
            </button>
            <span className="text-[#DCE3DE]" aria-hidden="true">
              /
            </span>
            <h1 className="text-xs sm:text-sm font-semibold text-[#525E57] truncate">
              Services &amp; Maintenance
            </h1>
          </div>

          <button
            type="button"
            onClick={onExploreProducts}
            className="text-xs font-semibold text-[#D96B1B] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            Browse Solar &amp; Purifier Products
          </button>
        </div>
      </div>

      {/* Main Services Banner & 4 Service Cards */}
      <ServicesSection config={config} variant="page" onBookService={onBookService} />

      {/* Clear 3-Step Service Process */}
      <section className="py-14 bg-white border-b border-[#DCE3DE]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
              Complete Service Provider
            </p>
            <h2 className="text-2xl sm:text-[30px] font-bold tracking-[-0.02em] text-[#113D2B] mb-2">
              How Our Service &amp; Maintenance Support Works
            </h2>
            <p className="text-sm sm:text-[15px] text-[#36423B] leading-relaxed">
              From installation to routine filter replacements and solar heater maintenance, all
              requests are handled by our Kathmandu and Lalitpur branch teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICE_WORKFLOW.map((step) => (
              <div
                key={step.num}
                className="p-6 bg-[#F6F8F6] border border-[#DCE3DE] rounded-lg space-y-2"
              >
                <span className="text-sm font-mono font-semibold text-[#D96B1B] tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#113D2B]">{step.title}</h3>
                <p className="text-sm text-[#36423B] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clear Contact Us Section with Phone, WhatsApp & Location */}
      <section className="py-14 lg:py-20 bg-[#F8F9F7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
                Service Support Desk
              </p>
              <h2 className="text-2xl sm:text-[30px] font-bold tracking-[-0.02em] text-[#113D2B] mb-2">
                Contact Us for Immediate Service Assistance
              </h2>
              <p className="text-sm sm:text-[15px] text-[#36423B] leading-relaxed">
                Call your nearest Kathmandu Valley showroom, chat with our team on WhatsApp, or book
                a service visit online.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={formatTelHref(config.primaryCallNumber)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call {config.primaryCallNumber}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#113D2B] bg-white border border-[#113D2B] hover:bg-[#F1F6F3] rounded transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp Service Line
              </a>
              <button
                type="button"
                onClick={() => onBookService(null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wrench className="w-4 h-4" aria-hidden="true" />
                Book a Service
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            {config.branches.map((branch, idx) => (
              <div
                key={branch.id}
                className="p-5 bg-white border border-[#DCE3DE] rounded-lg space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#D96B1B] tabular-nums">
                    0{idx + 1}
                  </span>
                  <MapPin className="w-4 h-4 text-[#113D2B] shrink-0" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#113D2B]">{branch.name}</h3>
                <p className="text-sm text-[#36423B]">{branch.address}</p>
                <div className="pt-2 border-t border-[#EAEFEA] space-y-1 text-xs sm:text-sm text-[#141A16] tabular-nums">
                  {branch.phones.map((ph) => (
                    <div key={ph}>
                      <a
                        href={formatTelHref(ph)}
                        className="inline-flex items-center gap-1.5 hover:text-[#113D2B] hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#525E57] shrink-0" aria-hidden="true" />
                        Tel: {ph}
                      </a>
                    </div>
                  ))}
                  {branch.mobiles?.map((mob) => (
                    <div key={mob}>
                      <a
                        href={formatTelHref(mob)}
                        className="inline-flex items-center gap-1.5 hover:text-[#113D2B] hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#525E57] shrink-0" aria-hidden="true" />
                        Mob: {mob}
                      </a>
                    </div>
                  ))}
                  {branch.mapsUrl && (
                    <div className="pt-1.5">
                      <a
                        href={branch.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D96B1B] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        View Location on Google Maps
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 bg-white border border-[#DCE3DE] rounded-lg flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-2 text-[#36423B]">
                <Mail className="w-4 h-4 text-[#113D2B]" aria-hidden="true" />
                <a href={`mailto:${config.email}`} className="font-medium hover:underline">
                  {config.email}
                </a>
              </span>
              <span className="inline-flex items-center gap-2 text-[#36423B] tabular-nums">
                <MessageCircle className="w-4 h-4 text-[#113D2B]" aria-hidden="true" />
                WhatsApp: +{config.whatsappNumber}
              </span>
              <span className="inline-flex items-center gap-2 text-[#36423B]">
                <Clock className="w-4 h-4 text-[#113D2B]" aria-hidden="true" />
                {config.businessHours}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
