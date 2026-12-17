import React, { useState } from 'react';
import {
  Factory,
  Sun,
  Droplets,
  Wind,
  CheckCircle2,
  MessageCircle,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import { SiteConfig } from '../types/catalog';
import {
  SERVICES_LIST,
  SERVICE_BANNER_COPY,
  ServiceIconType,
  ServiceItem,
} from '../data/servicesData';
import { buildWhatsAppUrl } from '../data/siteConfig';

interface ServicesSectionProps {
  config: SiteConfig;
  variant?: 'section' | 'page';
  onBookService: (service: ServiceItem | null) => void;
  onOpenServicesPage?: () => void;
}

function renderServiceIcon(icon: ServiceIconType, className = 'w-5 h-5 text-[#113D2B]') {
  switch (icon) {
    case 'plant':
      return <Factory className={className} aria-hidden="true" />;
    case 'solar':
      return <Sun className={className} aria-hidden="true" />;
    case 'purifier':
      return <Droplets className={className} aria-hidden="true" />;
    case 'chimney':
      return <Wind className={className} aria-hidden="true" />;
  }
}

const ServiceCardThumb: React.FC<{ service: ServiceItem }> = ({ service }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !service.image) {
    return (
      <div className="aspect-[16/10] w-full bg-[#F6F8F6] border-b border-[#DCE3DE] flex flex-col items-center justify-center p-6 text-center">
        {renderServiceIcon(service.icon, 'w-10 h-10 text-[#113D2B] mb-2')}
        <p className="text-xs font-semibold text-[#113D2B]">{service.title}</p>
      </div>
    );
  }

  return (
    <div className="aspect-[16/10] w-full bg-white border-b border-[#DCE3DE] overflow-hidden p-4 flex items-center justify-center">
      <img
        src={service.image}
        alt={service.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  config,
  variant = 'section',
  onBookService,
  onOpenServicesPage,
}) => {
  const generalServiceWhatsApp = buildWhatsAppUrl(
    config.whatsappNumber,
    'Hello Jalapadevi Water Solution Center, I would like to book cleaning, servicing, or repair assistance for my water/heating system.'
  );

  return (
    <section
      id={variant === 'section' ? 'services' : 'services-catalog'}
      className="py-14 lg:py-20 bg-[#F8F9F7] border-b border-[#DCE3DE]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
        {/* Strong Service Banner */}
        <div className="bg-[#113D2B] text-white rounded-lg border border-[#18513A] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#F4A261]">
                Services &amp; Maintenance
              </p>
              <h2 className="text-2xl sm:text-[34px] font-bold tracking-[-0.02em] leading-[1.15] text-white [text-wrap:balance]">
                {SERVICE_BANNER_COPY.headline}
              </h2>
              <p className="text-[15px] sm:text-[16px] text-white/85 leading-relaxed max-w-[60ch]">
                {SERVICE_BANNER_COPY.subheadline}
              </p>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-[62ch]">
                Along with product sales across Kathmandu and Lalitpur, our technicians handle
                installation, periodic cleaning, media and cartridge replacement, repair, and system
                upgrades.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-stretch shrink-0">
              <button
                type="button"
                onClick={() => onBookService(null)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B1B]"
              >
                <Wrench className="w-4 h-4" aria-hidden="true" />
                Book a Service
              </button>

              <a
                href={generalServiceWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#18513A] hover:bg-[#226B4D] border border-white/25 rounded transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Contact Us on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Section Header + Link to Dedicated Services Page (when inside Home view) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
              Complete After-Sales &amp; Field Care
            </p>
            <h3 className="text-xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#113D2B] leading-tight">
              Dedicated Servicing for Plants, Solar Heaters, Purifiers &amp; Chimneys
            </h3>
          </div>

          {variant === 'section' && onOpenServicesPage && (
            <button
              type="button"
              onClick={onOpenServicesPage}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#113D2B] bg-white border border-[#DCE3DE] hover:border-[#113D2B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <span>Open Full Services Page</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* 4 Individual Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES_LIST.map((service) => {
            const serviceWhatsAppUrl = buildWhatsAppUrl(
              config.whatsappNumber,
              `Hello Jalapadevi Water Solution Center, I need assistance with ${service.title}. Please share technician availability and service details.`
            );

            return (
              <article
                key={service.id}
                className="bg-white border border-[#DCE3DE] rounded-lg overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <ServiceCardThumb service={service} />

                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#525E57] mb-1">
                          <span className="font-mono font-semibold text-[#D96B1B] tabular-nums">
                            {service.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{service.kicker}</span>
                        </div>
                        <h4 className="text-lg sm:text-xl font-bold text-[#113D2B] leading-snug">
                          {service.title}
                        </h4>
                      </div>
                      <div className="w-10 h-10 rounded bg-[#F1F6F3] border border-[#DCE3DE] flex items-center justify-center shrink-0">
                        {renderServiceIcon(service.icon)}
                      </div>
                    </div>

                    <p className="text-sm text-[#36423B] leading-relaxed">
                      {service.shortDescription}
                    </p>

                    <ul className="pt-2 border-t border-[#EAEFEA] space-y-2">
                      {service.items.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-[#141A16]"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-6 py-4 bg-[#F6F8F6] border-t border-[#DCE3DE] flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onBookService(service)}
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Wrench className="w-4 h-4" aria-hidden="true" />
                    Book a Service
                  </button>

                  <a
                    href={serviceWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#113D2B] bg-white border border-[#DCE3DE] hover:border-[#113D2B] rounded transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    WhatsApp Inquiry
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
