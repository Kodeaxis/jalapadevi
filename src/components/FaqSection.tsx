import React, { useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import { SiteConfig } from '../types/catalog';
import { formatTelHref } from '../data/siteConfig';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does an evacuated-tube solar water heater work?',
    answer:
      'An evacuated-tube solar water heater works in four stages: (1) Vacuum tubes absorb sunlight and convert it into heat, (2) Heat transfers to water inside the system, (3) Heated water rises naturally into the insulated storage tank while cooler water moves toward the tubes, and (4) Tank insulation keeps water hot for later use.',
  },
  {
    question: 'What solar water heater capacities are available?',
    answer:
      'We offer the Rising Solar Water Heater in 200L, 250L, 300L, and 350L capacities, and the IQ 5G Solar Water Heater in 200L, 250L, 300L, and 400L capacities. General guidance ranges from small-to-medium households (200L) up to large families or higher demand (400L), depending on users and bathrooms.',
  },
  {
    question: 'Does the solar water heater include an electric backup heater?',
    answer:
      'Yes—electric backup heating is available on the IQ 5G Solar Water Heater range for additional heating when solar energy is insufficient. For the Rising Solar Water Heater series, please confirm electric backup availability with our branch.',
  },
  {
    question: 'What is the delivery timeline and are pipes included?',
    answer:
      'For the Rising Solar Water Heater series, delivery is approximately 1 week and pipes are charged separately. For rooftop plumbing scope, IQ 5G delivery scheduling, and Kathmandu Valley installation charges, confirm details with our Sanogaucharan, Guwarko, or Kalanki (NBTC Mall) branch.',
  },
  {
    question: 'What warranty is provided on solar water heaters and water purifiers?',
    answer:
      'The Rising Solar Water Heater carries a 15-year warranty plus an additional 5-year replacement guarantee. The IQ 5G Solar Water Heater carries a 20-year warranty (confirm exact coverage and inclusions against current manufacturer documentation). Select water purifier lines such as WATER IQ Micra and Rising filtration sheets list a 1-Year Warranty.',
  },
  {
    question: 'What general maintenance do solar water heaters and RO+UV purifiers require?',
    answer:
      'For solar water heaters, clean vacuum tubes periodically, inspect pipe connections for leaks, check the supporting structure, inspect valves and seals, check the electric backup system, and follow manufacturer maintenance instructions. RO+UV purifiers and pressure vessels require periodic cartridge changes and backwashing depending on raw water quality.',
  },
  {
    question: 'Can you treat yellow well or boring water in Kathmandu and Lalitpur?',
    answer:
      'Yes. As shown in our main catalog ("इनार बोरिङ्गको जस्तोसुकै पहेलो पानीलाई पिउन योग्य बनाईन्छ"), we supply Fiber, Metal, and Stainless Steel pressure vessel systems alongside RO+UV purifiers to make yellow well and boring water suitable for drinking.',
  },
];

interface FaqSectionProps {
  config: SiteConfig;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ config }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 lg:py-24 bg-[#F6F8F6] border-b border-[#DCE3DE]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B]">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#113D2B] leading-tight">
              Technical &amp; Service Answers
            </h2>
            <p className="text-sm text-[#36423B] leading-relaxed">
              Clear answers grounded in our printed product specifications. For site-specific
              questions, call any of our three valley showrooms.
            </p>
            <div className="pt-2">
              <a
                href={formatTelHref(config.primaryCallNumber)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#113D2B] hover:underline tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#D96B1B]" aria-hidden="true" />
                Speak with Technical Desk
              </a>
            </div>
          </div>

          {/* Right Column: Hairline-Divided Architectural Accordion */}
          <div className="lg:col-span-8 bg-white border border-[#DCE3DE] rounded divide-y divide-[#DCE3DE]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 hover:bg-[#FCFDFC] transition-colors cursor-pointer"
                  >
                    <span className="text-[15px] sm:text-base font-semibold text-[#113D2B]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#525E57] shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#D96B1B]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-0.5 text-sm text-[#36423B] leading-[1.65]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
