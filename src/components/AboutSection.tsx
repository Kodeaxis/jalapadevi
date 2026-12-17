import React from 'react';
import { SiteConfig } from '../types/catalog';

interface AboutSectionProps {
  config: SiteConfig;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ config }) => {
  return (
    <section id="about" className="py-16 lg:py-24 bg-white border-b border-[#DCE3DE]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Mission, Philosophy & Nepal Context */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
                About {config.businessName}
              </p>
              <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#113D2B] leading-tight mb-4">
                Clean Hot Water &amp; Safe Drinking Water Solutions for Nepal
              </h2>
              <p className="text-[15px] text-[#36423B] leading-[1.7] mb-4">
                {config.aboutMission}
              </p>
              <p className="text-[15px] text-[#36423B] leading-[1.7]">
                {config.aboutCommitment}
              </p>
            </div>

            <div className="pt-6 border-t border-[#DCE3DE] space-y-5">
              <div>
                <h3 className="text-base font-bold text-[#113D2B] mb-1.5">
                  Commitment to Product Quality
                </h3>
                <p className="text-sm text-[#36423B] leading-relaxed">
                  We supply documented product lines including The Rising Solar Water Heaters,
                  WATER IQ domestic and commercial RO systems, and multi-stage pressure vessel
                  filters with transparent manufacturer specifications.
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#113D2B] mb-1.5">
                  Customer Service Philosophy
                </h3>
                <p className="text-sm text-[#36423B] leading-relaxed">
                  Water quality and hot-water needs differ across Kathmandu and Lalitpur homes. We
                  prioritize straightforward technical guidance, honest pricing, and accessible
                  branch support for filter maintenance.
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#113D2B] mb-1.5">
                  Solar Thermal Adoption in Kathmandu Valley
                </h3>
                <p className="text-sm text-[#36423B] leading-relaxed">
                  Kathmandu&apos;s sunshine makes 200L–400L evacuated-tube solar water heaters a
                  practical, non-electric hot water investment alongside RO+UV purifiers and
                  pressure vessels for municipal, well, and boring water.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Verified Product Coverage & Branch Support */}
          <div className="lg:col-span-6 space-y-5">
            <div className="border border-[#DCE3DE] rounded bg-[#F6F8F6] p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-1.5">
                  Verified Product Lines
                </p>
                <h3 className="text-lg font-bold text-[#113D2B]">
                  Complete Water &amp; Solar Heating Support Across Kathmandu Valley
                </h3>
              </div>

              <div className="divide-y divide-[#DCE3DE] border-t border-b border-[#DCE3DE] text-sm">
                <div className="py-3.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#113D2B]">Solar Water Heaters</span>
                  <span className="text-[#36423B] tabular-nums">
                    Rising (200L–350L) &amp; IQ 5G (200L–400L)
                  </span>
                </div>
                <div className="py-3.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#113D2B]">Domestic Water Purifiers</span>
                  <span className="text-[#36423B] tabular-nums">
                    WATER IQ &amp; The Rising (7L – 15L)
                  </span>
                </div>
                <div className="py-3.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#113D2B]">Commercial RO Plants</span>
                  <span className="text-[#36423B] tabular-nums">
                    50 / 100 LPH &amp; 1000 LPH
                  </span>
                </div>
                <div className="py-3.5 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#113D2B]">Well &amp; Boring Filtration</span>
                  <span className="text-[#36423B]">
                    Fiber, Metal &amp; Stainless Steel Vessels
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#36423B] leading-relaxed">
                <p className="font-semibold text-[#113D2B] uppercase tracking-wider">
                  Showroom Locations
                </p>
                {config.branches.map((branch) => (
                  <p key={branch.id}>
                    <span className="font-semibold text-[#141A16]">{branch.name}:</span>{' '}
                    {branch.address}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
