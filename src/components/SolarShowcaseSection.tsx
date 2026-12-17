import React, { useState } from 'react';
import { MessageCircle, FileText, Check } from 'lucide-react';
import { Product, SiteConfig } from '../types/catalog';
import { buildWhatsAppUrl } from '../data/siteConfig';
import { ProductImage } from './ProductImage';

interface SolarShowcaseSectionProps {
  risingProduct: Product;
  iq5gProduct: Product;
  config: SiteConfig;
  onInquireProduct: (product: Product, selectedCapacity?: string) => void;
  onViewDetails: (product: Product) => void;
}

const RISING_CAPACITIES = [
  { label: '200 Litres', price: 'Rs. 45,000*', note: 'Earlier price list — confirm current rate at branch' },
  { label: '250 Litres', price: 'Rs. 53,000', note: 'SS304 inner & outer tank (0.5 mm)' },
  { label: '300 Litres', price: 'Rs. 61,000', note: 'Copper-coated vacuum tubes · 15-yr warranty' },
  { label: '350 Litres', price: 'Rs. 70,000*', note: 'Earlier price list — confirm current rate at branch' },
];

const IQ5G_CAPACITIES = [
  { label: '200 Litres', price: 'Rs. 56,000', note: '0.6 mm inner tank · Electric backup included' },
  { label: '250 Litres', price: 'Rs. 71,000', note: 'Triple-layer copper-coated tubes' },
  { label: '300 Litres', price: 'Rs. 85,000', note: 'Heavy-duty stand · 20-yr warranty' },
  { label: '400 Litres', price: 'Rs. 110,000', note: 'EMI available (50% down payment)' },
];

const COMPARISON_ROWS = [
  { feature: 'Inner tank', rising: 'SS304', iq5g: '0.6 mm' },
  { feature: 'Tank thickness', rising: '0.5 mm', iq5g: '0.6 mm' },
  { feature: 'Tube coating', rising: 'Copper-coated', iq5g: 'Triple-layer copper-coated' },
  { feature: 'Warranty', rising: '15 years', iq5g: '20 years' },
  { feature: 'Replacement guarantee', rising: 'Additional 5 years', iq5g: 'Manufacturer 20-yr coverage' },
  { feature: 'Electric backup', rising: 'Optional at branch', iq5g: 'Yes (included)' },
  { feature: 'Heavy stand', rising: 'Standard stand (heavy optional)', iq5g: 'Yes (included)' },
];

const WORKING_STAGES = [
  {
    step: '01',
    title: 'Solar Absorption',
    detail: 'Evacuated vacuum tubes absorb sunlight and convert solar radiation into heat.',
  },
  {
    step: '02',
    title: 'Water Heating',
    detail: 'Thermal energy transfers directly to the water circulating inside the system.',
  },
  {
    step: '03',
    title: 'Natural Circulation',
    detail: 'Heated water rises naturally into the insulated storage tank while cooler water moves downward toward the tubes.',
  },
  {
    step: '04',
    title: 'Hot Water Storage',
    detail: 'Tank insulation maintains water temperature for later use; electric backup (where equipped) provides additional heating when solar energy is insufficient.',
  },
];

const CAPACITY_GUIDANCE = [
  { capacity: '200L', guidance: 'Small to medium households' },
  { capacity: '250L', guidance: 'Medium households' },
  { capacity: '300L', guidance: 'Larger households' },
  { capacity: '350L', guidance: 'Large households' },
  { capacity: '400L', guidance: 'Large families or higher water demand' },
];

const MAINTENANCE_POINTS = [
  'Clean vacuum tubes periodically.',
  'Inspect pipe connections for leaks.',
  'Check the supporting structure.',
  'Inspect valves and seals.',
  'Check the electric backup system.',
  "Follow the manufacturer's maintenance instructions.",
];

const SystemEngineeringSvg: React.FC = () => (
  <svg
    viewBox="0 0 640 480"
    className="w-full h-full"
    role="img"
    aria-label="Evacuated-tube solar water heater system diagram showing auxiliary vent, outer tank, 55mm foam insulation, inner tank, and vacuum tubes"
  >
    <rect width="640" height="480" fill="#FFFFFF" />
    <text x="24" y="34" fontSize="12" fontWeight="700" letterSpacing="1.4" fill="#D96B1B">
      SOLAR WATER HEATER SYSTEM ARCHITECTURE
    </text>
    <text x="24" y="54" fontSize="13" fill="#525E57">
      Thermosyphon Circulation &amp; Insulated SS304 Tank Layout
    </text>

    {/* Support Frame */}
    <g stroke="#475569" strokeWidth="4" fill="none">
      <line x1="175" y1="168" x2="128" y2="395" />
      <line x1="465" y1="168" x2="512" y2="395" />
      <line x1="175" y1="175" x2="175" y2="395" />
      <line x1="465" y1="175" x2="465" y2="395" />
      <line x1="115" y1="395" x2="525" y2="395" />
      <line x1="152" y1="290" x2="488" y2="290" stroke="#94A3B8" strokeWidth="2.5" />
    </g>

    {/* Collector Tubes */}
    <g fill="#1E3A8A" stroke="#0F172A" strokeWidth="1">
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 186 + i * 24;
        return (
          <polygon
            key={i}
            points={`${x},192 ${x + 12},192 ${x - 24},382 ${x - 36},382`}
          />
        );
      })}
    </g>
    <rect x="142" y="376" width="322" height="10" rx="3" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />

    {/* Auxiliary Vent & Cold Supply Valve */}
    <rect x="212" y="92" width="8" height="36" fill="#475569" />
    <rect x="424" y="102" width="38" height="24" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />

    {/* Storage Tank */}
    <rect x="155" y="122" width="330" height="76" rx="38" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
    <rect x="172" y="132" width="296" height="56" rx="28" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
    <text x="320" y="165" textAnchor="middle" fontSize="13" fontWeight="700" fill="#113D2B">
      55mm Insulation · Inner &amp; Outer Tank
    </text>

    {/* Engineering Callouts */}
    <g fontSize="11.5" fontWeight="600" fill="#141A16">
      <line x1="216" y1="92" x2="155" y2="92" stroke="#D96B1B" strokeWidth="1.2" />
      <text x="24" y="96">Auxiliary Air Vent</text>

      <line x1="462" y1="112" x2="505" y2="112" stroke="#D96B1B" strokeWidth="1.2" />
      <text x="510" y="108">Automatic Cold</text>
      <text x="510" y="122">Water Inlet</text>

      <line x1="155" y1="160" x2="96" y2="160" stroke="#113D2B" strokeWidth="1.2" />
      <text x="24" y="156">Outer Tank</text>
      <text x="24" y="170" fill="#525E57">(SS304 / Galvanized)</text>

      <line x1="146" y1="264" x2="96" y2="264" stroke="#113D2B" strokeWidth="1.2" />
      <text x="24" y="260">Evacuated</text>
      <text x="24" y="274">Vacuum Tubes</text>

      <line x1="464" y1="381" x2="505" y2="381" stroke="#113D2B" strokeWidth="1.2" />
      <text x="510" y="378">Bottom Tube</text>
      <text x="510" y="392">Holder Rail</text>
    </g>
  </svg>
);

const TubeCutawaySvg: React.FC = () => (
  <svg
    viewBox="0 0 640 480"
    className="w-full h-full"
    role="img"
    aria-label="Vacuum tube cross-section diagram showing water tank shell, 55mm foam insulation, condenser, rubber ring, heat pipe, glass tube, and end cap"
  >
    <rect width="640" height="480" fill="#FFFFFF" />
    <text x="24" y="34" fontSize="12" fontWeight="700" letterSpacing="1.4" fill="#D96B1B">
      EVACUATED VACUUM TUBE CUTAWAY
    </text>
    <text x="24" y="54" fontSize="13" fill="#525E57">
      Heat Transfer from Copper-Coated Absorber Tube into Insulated Storage Tank
    </text>

    {/* Tank Cross-Section Circle */}
    <circle cx="430" cy="185" r="105" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
    <circle cx="430" cy="185" r="95" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    <circle cx="430" cy="185" r="72" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
    <path d="M358 185 A72 72 0 0 1 502 185 Z" fill="#FCA5A5" opacity="0.65" />
    <text x="430" y="160" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#991B1B">
      Hot Water
    </text>
    <text x="430" y="218" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0369A1">
      Cold Water
    </text>

    {/* Diagonal Evacuated Glass Tube */}
    <g transform="translate(425, 185) rotate(135)">
      <rect x="-14" y="0" width="28" height="255" rx="14" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="2.5" />
      <rect x="-9" y="12" width="18" height="232" rx="9" fill="#1E40AF" opacity="0.85" />
      {/* Copper Heat Pipe */}
      <rect x="-3" y="-32" width="6" height="260" rx="3" fill="#EA580C" />
      {/* Condenser bulb */}
      <ellipse cx="0" cy="-36" rx="7" ry="12" fill="#C2410C" />
      {/* End Cap */}
      <path d="M-12 248 Q0 264 12 248" fill="#64748B" stroke="#0F172A" strokeWidth="1.5" />
    </g>

    {/* Clean Callouts */}
    <g fontSize="11.5" fontWeight="600" fill="#141A16">
      <line x1="430" y1="80" x2="520" y2="80" stroke="#113D2B" strokeWidth="1.2" />
      <text x="526" y="84">Outer SS Shell</text>

      <line x1="510" y1="130" x2="526" y2="130" stroke="#D96B1B" strokeWidth="1.2" />
      <text x="530" y="126">55 mm Foam</text>
      <text x="530" y="140">Insulation</text>

      <line x1="395" y1="154" x2="308" y2="124" stroke="#C2410C" strokeWidth="1.2" />
      <text x="234" y="128">Condenser</text>

      <line x1="336" y1="268" x2="245" y2="238" stroke="#113D2B" strokeWidth="1.2" />
      <text x="155" y="236">Heat Pipe &amp;</text>
      <text x="155" y="250">Copper Coating</text>

      <line x1="252" y1="364" x2="170" y2="364" stroke="#113D2B" strokeWidth="1.2" />
      <text x="108" y="368">End Cap</text>

      <text x="155" y="308" fill="#D96B1B" fontWeight="700">
        Solar Irradiation ↘↘↘
      </text>
    </g>
  </svg>
);

export const SolarShowcaseSection: React.FC<SolarShowcaseSectionProps> = ({
  risingProduct,
  iq5gProduct,
  config,
  onInquireProduct,
  onViewDetails,
}) => {
  const [activeRange, setActiveRange] = useState<'rising' | 'iq5g'>('rising');
  const [risingCapIdx, setRisingCapIdx] = useState(0);
  const [iq5gCapIdx, setIq5gCapIdx] = useState(0);
  const [activeVisual, setActiveVisual] = useState<'rooftop' | 'unit' | 'system' | 'tube'>('rooftop');
  const [guideTab, setGuideTab] = useState<'compare' | 'how-it-works' | 'capacity-maintenance'>('compare');

  const activeProduct = activeRange === 'rising' ? risingProduct : iq5gProduct;

  const dynamicRisingCapacities =
    risingProduct.capacityPrices && risingProduct.capacityPrices.length > 0
      ? risingProduct.capacityPrices.map((cp, idx) => ({
          label: cp.capacity,
          price: cp.price,
          note:
            RISING_CAPACITIES[idx]?.note ||
            (cp.needsConfirmation ? 'Earlier price list — confirm current rate at branch' : 'SS304 inner & outer tank'),
        }))
      : RISING_CAPACITIES;

  const dynamicIq5gCapacities =
    iq5gProduct.capacityPrices && iq5gProduct.capacityPrices.length > 0
      ? iq5gProduct.capacityPrices.map((cp, idx) => ({
          label: cp.capacity,
          price: cp.price,
          note: IQ5G_CAPACITIES[idx]?.note || '0.6 mm inner tank · 20-yr warranty',
        }))
      : IQ5G_CAPACITIES;

  const activeCapacities =
    activeRange === 'rising' ? dynamicRisingCapacities : dynamicIq5gCapacities;
  const activeCapIndex = activeRange === 'rising' ? risingCapIdx : iq5gCapIdx;
  const selectedCap = activeCapacities[activeCapIndex] || activeCapacities[0];

  const whatsappHref = buildWhatsAppUrl(
    config.whatsappNumber,
    `Hello Jalapadevi Water Solution Center, I would like to inquire about ${activeProduct.name} (${selectedCap.label} — ${selectedCap.price}). Please share current pricing, delivery, and installation details.`
  );

  return (
    <section
      id="solar-water-heaters"
      className="py-16 lg:py-24 bg-[#F6F8F6] border-b border-[#DCE3DE]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading & Series Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
              Solar Water Heating Solutions
            </p>
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#113D2B] leading-tight mb-2">
              Rising &amp; IQ 5G Solar Water Heaters (200L – 400L)
            </h2>
            <p className="text-sm text-[#36423B] leading-relaxed">
              Choose between our SS304 Rising series (15-year warranty) and our IQ 5G series
              (0.6 mm inner tank, triple-layer copper-coated tubes, electric backup &amp; 20-year
              warranty).
            </p>
          </div>

          <div
            className="inline-flex flex-wrap bg-white p-1 border border-[#DCE3DE] rounded shrink-0 self-start lg:self-auto"
            role="tablist"
            aria-label="Solar Water Heater Range"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeRange === 'rising'}
              onClick={() => {
                setActiveRange('rising');
                setActiveVisual('rooftop');
              }}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                activeRange === 'rising'
                  ? 'bg-[#113D2B] text-white'
                  : 'text-[#36423B] hover:text-[#113D2B]'
              }`}
            >
              Rising Solar (200L–350L)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeRange === 'iq5g'}
              onClick={() => {
                setActiveRange('iq5g');
                setActiveVisual('unit');
              }}
              className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                activeRange === 'iq5g'
                  ? 'bg-[#113D2B] text-white'
                  : 'text-[#36423B] hover:text-[#113D2B]'
              }`}
            >
              IQ 5G Solar (200L–400L)
            </button>
          </div>
        </div>

        {/* Main Interactive Product Card */}
        <div className="bg-white border border-[#DCE3DE] rounded p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Visual Switcher */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <div className="border border-[#DCE3DE] rounded overflow-hidden bg-white p-3 sm:p-4">
              {activeVisual === 'system' ? (
                <div className="aspect-[4/3] w-full flex items-center justify-center bg-white">
                  <SystemEngineeringSvg />
                </div>
              ) : activeVisual === 'tube' ? (
                <div className="aspect-[4/3] w-full flex items-center justify-center bg-white">
                  <TubeCutawaySvg />
                </div>
              ) : activeRange === 'rising' ? (
                <ProductImage
                  src={risingProduct.image || '/assets/aistudio/rising_orginal_photo__6a09d830.jpeg'}
                  alt={`${risingProduct.name} rooftop photo`}
                  aspectClassName="aspect-[4/3]"
                  className="w-full h-full object-contain"
                  fallbackTitle={risingProduct.name}
                />
              ) : (
                <ProductImage
                  src={
                    iq5gProduct.image ||
                    '/assets/aistudio/IQ-SOLAR_Stainless_Steel_Solar_Water_Heater__1__e39c3985.png'
                  }
                  alt={`${iq5gProduct.name} official photo`}
                  aspectClassName="aspect-[4/3]"
                  className="w-full h-full object-contain"
                  fallbackTitle={iq5gProduct.name}
                />
              )}
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Solar heater catalog views"
            >
              {activeRange === 'rising' ? (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeVisual === 'rooftop'}
                  onClick={() => setActiveVisual('rooftop')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeVisual === 'rooftop'
                      ? 'bg-[#113D2B] text-white border-[#113D2B]'
                      : 'bg-[#F6F8F6] text-[#36423B] border-[#DCE3DE] hover:border-[#113D2B]'
                  }`}
                >
                  Rooftop Photo
                </button>
              ) : (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeVisual === 'unit'}
                  onClick={() => setActiveVisual('unit')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeVisual === 'unit'
                      ? 'bg-[#113D2B] text-white border-[#113D2B]'
                      : 'bg-[#F6F8F6] text-[#36423B] border-[#DCE3DE] hover:border-[#113D2B]'
                  }`}
                >
                  IQ 5G Overview
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={activeVisual === 'system'}
                onClick={() => setActiveVisual('system')}
                className={`px-3.5 py-2 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeVisual === 'system'
                    ? 'bg-[#113D2B] text-white border-[#113D2B]'
                    : 'bg-[#F6F8F6] text-[#36423B] border-[#DCE3DE] hover:border-[#113D2B]'
                }`}
              >
                System Diagram
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeVisual === 'tube'}
                onClick={() => setActiveVisual('tube')}
                className={`px-3.5 py-2 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeVisual === 'tube'
                    ? 'bg-[#113D2B] text-white border-[#113D2B]'
                    : 'bg-[#F6F8F6] text-[#36423B] border-[#DCE3DE] hover:border-[#113D2B]'
                }`}
              >
                Tube Cutaway
              </button>
            </div>
          </div>

          {/* Right: Capacity Price Matrix, Specs & Lead Actions */}
          <div className="lg:col-span-6 space-y-6 min-w-0">
            <div>
              <p className="text-xs font-medium text-[#525E57] mb-1">
                {activeProduct.brand} <span aria-hidden="true">·</span> {activeProduct.capacity}
              </p>
              <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.015em] text-[#113D2B] mb-2">
                {activeProduct.name}
              </h3>
              <p className="text-2xl font-bold text-[#113D2B] tabular-nums">
                {selectedCap.price}{' '}
                <span className="text-xs font-normal text-[#525E57]">
                  ({selectedCap.label})
                </span>
              </p>
              <p className="text-xs text-[#C85A10] mt-1">{selectedCap.note}</p>
            </div>

            {/* Capacity Selector with Prices */}
            <div className="pt-3 border-t border-[#DCE3DE]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#525E57] mb-3">
                Select Capacity &amp; View Price
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {activeCapacities.map((cap, idx) => {
                  const isSelected = activeCapIndex === idx;
                  return (
                    <button
                      key={cap.label}
                      type="button"
                      onClick={() =>
                        activeRange === 'rising' ? setRisingCapIdx(idx) : setIq5gCapIdx(idx)
                      }
                      className={`py-2.5 px-2.5 text-left rounded border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#113D2B] text-white border-[#113D2B]'
                          : 'bg-[#F6F8F6] text-[#141A16] border-[#DCE3DE] hover:border-[#113D2B]'
                      }`}
                    >
                      <span className="block text-xs font-bold tabular-nums">{cap.label}</span>
                      <span
                        className={`block text-[11px] tabular-nums mt-0.5 ${
                          isSelected ? 'text-white/85' : 'text-[#525E57]'
                        }`}
                      >
                        {cap.price}
                      </span>
                    </button>
                  );
                })}
              </div>
              {activeRange === 'rising' ? (
                <p className="text-xs text-[#525E57] mt-2.5">
                  *200L and 350L prices are from the earlier price list and subject to current
                  branch confirmation. Delivery: approx. 1 week · Pipes: separate.
                </p>
              ) : (
                <p className="text-xs text-[#525E57] mt-2.5">
                  EMI available with 50% down payment. Request full manufacturer warranty sheet and
                  site plumbing estimate at your nearest branch.
                </p>
              )}
            </div>

            {/* Technical Highlights */}
            <div className="border-t border-[#DCE3DE] pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#525E57] mb-3">
                Key Specifications
              </h4>
              <ul className="space-y-2 text-sm text-[#36423B]">
                {activeProduct.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp {selectedCap.label}
              </a>

              <button
                type="button"
                onClick={() =>
                  onInquireProduct(activeProduct, `${selectedCap.label} (${selectedCap.price})`)
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                Request Quotation
              </button>

              <button
                type="button"
                onClick={() => onViewDetails(activeProduct)}
                className="inline-flex items-center justify-center px-3 py-3 text-sm font-semibold text-[#113D2B] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Full Spec Sheet
              </button>
            </div>
          </div>
        </div>

        {/* Comparison, Working Principles & Capacity Guidance Module */}
        <div className="mt-8 bg-white border border-[#DCE3DE] rounded overflow-hidden">
          <div
            className="border-b border-[#DCE3DE] px-4 sm:px-6 pt-3 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Solar Water Heater Engineering Guides"
          >
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'compare'}
              onClick={() => setGuideTab('compare')}
              className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                guideTab === 'compare'
                  ? 'border-[#D96B1B] text-[#113D2B]'
                  : 'border-transparent text-[#525E57] hover:text-[#113D2B]'
              }`}
            >
              Rising vs IQ 5G Comparison
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'how-it-works'}
              onClick={() => setGuideTab('how-it-works')}
              className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                guideTab === 'how-it-works'
                  ? 'border-[#D96B1B] text-[#113D2B]'
                  : 'border-transparent text-[#525E57] hover:text-[#113D2B]'
              }`}
            >
              How It Works (4 Stages)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'capacity-maintenance'}
              onClick={() => setGuideTab('capacity-maintenance')}
              className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                guideTab === 'capacity-maintenance'
                  ? 'border-[#D96B1B] text-[#113D2B]'
                  : 'border-transparent text-[#525E57] hover:text-[#113D2B]'
              }`}
            >
              Capacity Guide &amp; Maintenance
            </button>
          </div>

          <div className="p-5 sm:p-8">
            {guideTab === 'compare' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE3DE] text-xs uppercase tracking-wider text-[#525E57]">
                      <th className="py-3 pr-4 font-semibold">Feature</th>
                      <th className="py-3 px-4 font-semibold text-[#113D2B]">Rising</th>
                      <th className="py-3 pl-4 font-semibold text-[#113D2B]">IQ 5G</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEFEA]">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature}>
                        <th className="py-3 pr-4 font-medium text-[#525E57]">{row.feature}</th>
                        <td className="py-3 px-4 text-[#141A16] tabular-nums">{row.rising}</td>
                        <td className="py-3 pl-4 text-[#141A16] tabular-nums">{row.iq5g}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {guideTab === 'how-it-works' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {WORKING_STAGES.map((stage) => (
                  <div key={stage.step} className="space-y-1.5">
                    <span className="text-xs font-mono font-semibold text-[#D96B1B]">
                      Stage {stage.step}
                    </span>
                    <h4 className="text-base font-bold text-[#113D2B]">{stage.title}</h4>
                    <p className="text-sm text-[#36423B] leading-relaxed">{stage.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {guideTab === 'capacity-maintenance' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-6 min-w-0">
                  <h4 className="text-sm font-bold text-[#113D2B] mb-3">
                    Understanding Capacity
                  </h4>
                  <div className="overflow-x-auto border border-[#DCE3DE] rounded">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#F6F8F6] text-xs uppercase tracking-wider text-[#525E57]">
                        <tr>
                          <th className="py-2.5 px-4 border-b border-[#DCE3DE]">Capacity</th>
                          <th className="py-2.5 px-4 border-b border-[#DCE3DE]">
                            General Household Guidance
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE3DE]">
                        {CAPACITY_GUIDANCE.map((item) => (
                          <tr key={item.capacity}>
                            <td className="py-2.5 px-4 font-semibold text-[#113D2B] tabular-nums">
                              {item.capacity}
                            </td>
                            <td className="py-2.5 px-4 text-[#36423B]">{item.guidance}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-[#525E57] mt-2.5">
                    Actual suitability depends on the number of users, bathrooms, and daily
                    hot-water consumption.
                  </p>
                </div>

                <div className="lg:col-span-6 min-w-0">
                  <h4 className="text-sm font-bold text-[#113D2B] mb-3">
                    General Maintenance Checklist
                  </h4>
                  <ul className="space-y-2.5 text-sm text-[#36423B]">
                    {MAINTENANCE_POINTS.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
