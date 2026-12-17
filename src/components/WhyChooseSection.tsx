import React from 'react';
import { SiteConfig } from '../types/catalog';
import { formatTelHref } from '../data/siteConfig';

interface WhyChooseSectionProps {
  config: SiteConfig;
  onRequestQuote: () => void;
}

const ADVANTAGES = [
  {
    num: '01',
    title: 'Multi-Category Water & Solar Lineup',
    body: 'Choose from 200L–400L evacuated-tube solar water heaters, domestic 7L–15L RO+UV purifiers, 50–1000 LPH commercial RO plants, and pressure vessels.',
  },
  {
    num: '02',
    title: 'Well & Boring Water Treatment Capability',
    body: 'Fiber, metal, and stainless steel pressure vessels are offered specifically to make yellow well and boring water safe for drinking.',
  },
  {
    num: '03',
    title: 'Non-Electric Solar Energy Savings',
    body: 'The Rising Solar Water Heater heats water using evacuated glass tubes and 55 mm foam insulation—requiring no electricity, gas, or diesel during solar heating.',
  },
  {
    num: '04',
    title: 'Manufacturer Warranty & Component Support',
    body: 'Applicable models carry 1-Year Warranty coverage and recognized components (such as Philips UV mechanisms, Shakti/Kirloskar pumps, and Vontron membranes). Confirm model-wise warranty cards at purchase.',
  },
  {
    num: '05',
    title: 'Technical Guidance Before Purchase',
    body: 'Discuss household member count, raw water TDS or iron levels, roof orientation, and inlet pressure with our Kathmandu or Lalitpur branch before selecting capacity.',
  },
  {
    num: '06',
    title: 'Three Valley Branches for Ongoing Service',
    body: 'Direct showroom and telephone assistance across Sanogaucharan (Kathmandu), Guwarko (Lalitpur), and NBTC Mall, Kalanki (Kathmandu) for cartridge replacements and inquiries.',
  },
];

export const WhyChooseSection: React.FC<WhyChooseSectionProps> = ({ config, onRequestQuote }) => {
  return (
    <section
      id="why-choose-us"
      className="py-16 lg:py-24 bg-[#F6F8F6] border-b border-[#DCE3DE]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Engineering Thesis + Confirmation Band */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
                Why Choose Jalapadevi
              </p>
              <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#113D2B] leading-tight mb-3">
                Practical Engineering &amp; Local Support Across Kathmandu Valley
              </h2>
              <p className="text-[15px] text-[#36423B] leading-relaxed">
                Every recommendation is matched to your water source, daily hot-water volume, and
                available rooftop or kitchen space.
              </p>
            </div>

            <div className="p-6 bg-[#113D2B] text-white rounded space-y-4">
              <h3 className="text-base font-bold tracking-wide">
                Installation, Delivery &amp; Warranty Confirmation
              </h3>
              <p className="text-sm text-white/85 leading-relaxed">
                Installation scope, rooftop plumbing requirements, Kathmandu Valley delivery charges,
                and exact warranty terms vary by capacity (200L–400L solar units, domestic
                purifiers, or commercial plants). Confirm written terms with our Sanogaucharan,
                Guwarko, or Kalanki (NBTC Mall) branch before scheduling site work.
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors whitespace-nowrap cursor-pointer"
                >
                  Request Site Quotation
                </button>
                <a
                  href={formatTelHref(config.primaryCallNumber)}
                  className="px-4 py-2.5 text-sm font-semibold text-white border border-white/35 hover:bg-white/10 rounded transition-colors whitespace-nowrap"
                >
                  Call Branch
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Hairline-Divided Numbered Engineering Standards */}
          <div className="lg:col-span-7 border-y border-[#DCE3DE] divide-y divide-[#DCE3DE] bg-white px-6 rounded border-x">
            {ADVANTAGES.map((item) => (
              <div key={item.num} className="py-5 sm:py-6 flex items-start gap-5">
                <span className="text-sm font-mono font-semibold text-[#D96B1B] pt-0.5 tabular-nums shrink-0">
                  {item.num}
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#113D2B] mb-1">{item.title}</h3>
                  <p className="text-sm text-[#36423B] leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
