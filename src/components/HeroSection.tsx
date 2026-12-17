import React from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { SiteConfig } from '../types/catalog';
import { formatTelHref } from '../data/siteConfig';

interface HeroSectionProps {
  config: SiteConfig;
  onExploreProducts: () => void;
  onContactUs: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  config,
  onExploreProducts,
  onContactUs,
}) => {
  return (
    <section id="home" className="bg-white border-b border-[#DCE3DE]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Headline, Intro & Two Required CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-between py-1 min-w-0">
            <div>
              <p className="text-[13px] font-medium text-[#525E57] mb-5">
                {config.nepaliName} <span aria-hidden="true">·</span> Kathmandu &amp; Lalitpur, Nepal
              </p>

              <h1 className="text-[clamp(2rem,3.6vw,3.35rem)] font-bold leading-[1.09] tracking-[-0.025em] text-[#113D2B] mb-5">
                {config.heroHeadline}
              </h1>

              <p className="text-[16px] sm:text-[17px] leading-[1.65] text-[#36423B] max-w-[56ch] mb-8">
                {config.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onExploreProducts}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B1B]"
                >
                  Explore Products
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onContactUs}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#113D2B] bg-white border border-[#113D2B] hover:bg-[#F1F6F3] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#113D2B]"
                >
                  Contact Us
                </button>
              </div>
            </div>

            <div className="mt-10 pt-5 border-t border-[#DCE3DE] flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#525E57]">
              <a
                href={formatTelHref(config.primaryCallNumber)}
                className="inline-flex items-center gap-1.5 font-medium text-[#113D2B] hover:underline tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#D96B1B]" aria-hidden="true" />
                Sanogaucharan: 01-4439397
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={formatTelHref('01-5542568')}
                className="font-medium text-[#113D2B] hover:underline tabular-nums"
              >
                Guwarko: 01-5542568
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={formatTelHref('9851018233')}
                className="font-medium text-[#113D2B] hover:underline tabular-nums"
              >
                Kalanki (NBTC Mall): 9851018233
              </a>
            </div>
          </div>

          {/* Right Column: Authentic Kathmandu Rooftop Photo of Rising Solar Water Heater */}
          <div className="lg:col-span-5 flex min-w-0">
            <div className="w-full rounded border border-[#DCE3DE] bg-[#F6F8F6] flex flex-col overflow-hidden">
              <div className="flex-1 min-h-[300px] sm:min-h-[340px] lg:min-h-[430px] bg-[#F6F8F6] overflow-hidden">
                <img
                  src="/assets/aistudio/rising_orginal_photo__6a09d830.jpeg"
                  alt="Rising Solar Water Heater installed on a Kathmandu rooftop"
                  referrerPolicy="no-referrer"
                  className="w-full h-full max-h-[460px] object-cover object-[50%_46%]"
                />
              </div>
              <div className="px-5 py-3.5 bg-[#113D2B] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold tracking-wide">
                  Rising Solar Water Heater · 200 to 350 Ltr.
                </span>
                <span className="text-white/80">Rooftop Installation Photo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline-Divided 4-Column Product Line Architecture Strip */}
        <div className="mt-12 pt-8 border-t border-[#DCE3DE] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-6 sm:gap-y-8 lg:gap-y-0 lg:divide-x lg:divide-[#DCE3DE]">
          <div className="lg:pr-6">
            <p className="text-xs font-medium text-[#525E57] mb-1">Solar Water Heaters</p>
            <p className="text-xl font-bold text-[#113D2B] tabular-nums tracking-tight">
              200 – 400 Ltr.
            </p>
            <p className="text-[13px] text-[#525E57] mt-1 leading-snug">
              Rising (Rs. 53,000+) &amp; IQ 5G (Rs. 56,000+)
            </p>
          </div>

          <div className="lg:px-6">
            <p className="text-xs font-medium text-[#525E57] mb-1">Domestic RO+UV Purifiers</p>
            <p className="text-xl font-bold text-[#113D2B] tabular-nums tracking-tight">
              7 – 15 Liters
            </p>
            <p className="text-[13px] text-[#525E57] mt-1 leading-snug">
              WATER IQ &amp; Rising units from Rs. 15,000
            </p>
          </div>

          <div className="lg:px-6">
            <p className="text-xs font-medium text-[#525E57] mb-1">Commercial RO Plants</p>
            <p className="text-xl font-bold text-[#113D2B] tabular-nums tracking-tight">
              50 – 1000 LPH
            </p>
            <p className="text-[13px] text-[#525E57] mt-1 leading-snug">
              Commercial offices &amp; institutions
            </p>
          </div>

          <div className="lg:pl-6">
            <p className="text-xs font-medium text-[#525E57] mb-1">Well &amp; Boring Vessels</p>
            <p className="text-xl font-bold text-[#113D2B] tracking-tight">Fiber, Metal &amp; SS</p>
            <p className="text-[13px] text-[#525E57] mt-1 leading-snug">
              Well &amp; boring yellow water filtration
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
