import React, { useEffect, useState } from 'react';
import { Phone, MessageCircle, MapPin, Mail, Clock, CheckCircle2, ExternalLink } from 'lucide-react';
import { Product, SiteConfig } from '../types/catalog';
import { buildWhatsAppUrl, formatTelHref } from '../data/siteConfig';
import { submitCustomerInquiry } from '../services/firestoreService';
import { useAuth } from '../context/AuthContext';

export interface InquiryPreset {
  productName: string;
  capacity?: string;
  nonce: number;
}

interface ContactSectionProps {
  config: SiteConfig;
  products: Product[];
  inquiryPreset?: InquiryPreset | null;
}

const BRANCH_EMBED_URLS: Record<string, { label: string; embedUrl: string; fallbackUrl: string }> = {
  kathmandu: {
    label: 'Kathmandu Branch — Sanogaucharan, Kathmandu',
    embedUrl: 'https://www.google.com/maps?q=Sanogaucharan,+Kathmandu,+Nepal&hl=en&z=16&output=embed',
    fallbackUrl: 'https://www.google.com/maps/search/?api=1&query=Sanogaucharan,+Kathmandu,+Nepal',
  },
  lalitpur: {
    label: 'Lalitpur Branch — Guwarko, Lalitpur',
    embedUrl: 'https://www.google.com/maps?q=Guwarko,+Lalitpur,+Nepal&hl=en&z=16&output=embed',
    fallbackUrl: 'https://www.google.com/maps/search/?api=1&query=Guwarko,+Lalitpur,+Nepal',
  },
  kalanki: {
    label: 'Kalanki Branch — NBTC Mall, Kalanki, Kathmandu',
    embedUrl: 'https://www.google.com/maps?q=27.6888486,85.2860739&hl=en&z=17&output=embed',
    fallbackUrl: 'https://maps.app.goo.gl/q2fGobCANh8YhLhK9',
  },
};

export const ContactSection: React.FC<ContactSectionProps> = ({
  config,
  products,
  inquiryPreset,
}) => {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('Solar Water Heater (200L–400L)');
  const [capacity, setCapacity] = useState('');
  const [preferredBranch, setPreferredBranch] = useState(
    config.branches[0] ? `${config.branches[0].name} — ${config.branches[0].address.replace(', Nepal', '')}` : 'Kathmandu Branch'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedData, setSubmittedData] = useState<{ summary: string } | null>(null);
  const [activeMapBranchId, setActiveMapBranchId] = useState<string>('kalanki');

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.displayName || '');
      setPhone((prev) => prev || profile.phone || '');
      setEmail((prev) => prev || profile.email || '');
    } else if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, profile]);

  useEffect(() => {
    if (inquiryPreset) {
      setInterest(inquiryPreset.productName);
      setCapacity(inquiryPreset.capacity || '');
      setSubmittedData(null);
      setFormError('');
    }
  }, [inquiryPreset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[^\d+\-\s]/g, '').trim();
    if (!name.trim() || cleanedPhone.length < 7) {
      setFormError('Please provide your full name and a valid phone number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address or leave it blank.');
      return;
    }
    setFormError('');
    setSubmitting(true);

    const matchedProduct = products.find((p) => p.name === interest);
    try {
      await submitCustomerInquiry({
        customerName: name.trim(),
        phone: cleanedPhone,
        email: email.trim(),
        productId: matchedProduct?.id || '',
        productName: interest,
        capacity: capacity.trim() || matchedProduct?.capacity || '',
        branch: preferredBranch,
        location: profile?.city || '',
        message: message.trim(),
        source: 'contact-form',
        userId: user?.uid || '',
      });
    } catch {
      // Allow direct WhatsApp / Email fallback even if offline
    } finally {
      setSubmitting(false);
    }

    const capPart = capacity.trim() ? ` (${capacity.trim()})` : '';
    const summary = `Inquiry from ${name.trim()} | Phone: ${cleanedPhone}${
      email.trim() ? ` | Email: ${email.trim()}` : ''
    } | Branch: ${preferredBranch} | Product: ${interest}${capPart}${
      message.trim() ? ` | Notes: ${message.trim()}` : ''
    }`;
    setSubmittedData({ summary });
  };

  const activeBranchObj =
    config.branches.find((b) => b.id === activeMapBranchId) || config.branches[config.branches.length - 1];
  const mapMeta = BRANCH_EMBED_URLS[activeMapBranchId] || BRANCH_EMBED_URLS.kalanki;
  const activeEmbedUrl =
    activeMapBranchId === 'kalanki' && config.googleMapsEmbedUrl
      ? config.googleMapsEmbedUrl
      : mapMeta.embedUrl;
  const activeMapsLink = activeBranchObj?.mapsUrl || mapMeta.fallbackUrl;

  return (
    <section id="contact" className="py-16 lg:py-24 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
            Contact Us &amp; Showrooms
          </p>
          <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#113D2B] mb-3">
            Visit or Call Our Kathmandu &amp; Lalitpur Branches
          </h2>
          <p className="text-[15px] text-[#36423B] leading-relaxed">
            Reach out for solar water heater pricing, RO+UV purifier selection, or well/boring
            water filtration quotations across the Kathmandu Valley.
          </p>
        </div>

        {/* 3-Branch Showroom Directory */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {config.branches.map((branch, idx) => {
            const branchMapHref =
              branch.mapsUrl ||
              BRANCH_EMBED_URLS[branch.id]?.fallbackUrl ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address)}`;
            return (
              <div
                key={branch.id}
                className="p-5 bg-[#F6F8F6] border border-[#DCE3DE] rounded space-y-2.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#D96B1B] tabular-nums">
                    0{idx + 1}
                  </span>
                  <MapPin className="w-4 h-4 text-[#113D2B] shrink-0" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#113D2B]">{branch.name}</h3>
                <p className="text-sm text-[#36423B]">{branch.address}</p>
                <div className="pt-2 border-t border-[#DCE3DE] space-y-1 text-xs sm:text-sm text-[#141A16] tabular-nums">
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
                  <div className="pt-1.5 flex flex-wrap items-center gap-3">
                    <a
                      href={branchMapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D96B1B] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Open in Google Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveMapBranchId(branch.id)}
                      className="text-xs font-semibold text-[#113D2B] hover:underline cursor-pointer"
                    >
                      Show on map below
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Email, WhatsApp, Hours & 3-Branch Interactive Map */}
          <div className="lg:col-span-6 space-y-6 min-w-0">
            {/* Email, WhatsApp & Business Hours Card */}
            <div className="p-5 bg-[#F8F9F7] border border-[#E2E8E4] rounded-lg space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 break-all">
                  <span className="font-semibold text-[#113D2B]">Email: </span>
                  <a href={`mailto:${config.email}`} className="text-[#36423B] hover:underline">
                    {config.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-[#113D2B]">WhatsApp Inquiry Line: </span>
                  <a
                    href={buildWhatsAppUrl(
                      config.whatsappNumber,
                      'Hello Jalapadevi Water Solution Center, I would like to inquire about your products.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#113D2B] font-medium hover:underline tabular-nums"
                  >
                    +{config.whatsappNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-[#113D2B]">Business Hours: </span>
                  <span className="text-[#36423B]">{config.businessHours}</span>
                </div>
              </div>
            </div>

            {/* 3-Branch Google Maps Viewer */}
            <div className="border border-[#DCE3DE] rounded overflow-hidden bg-[#F6F8F6]">
              <div
                className="flex flex-wrap gap-1.5 p-2.5 bg-white border-b border-[#DCE3DE]"
                role="tablist"
                aria-label="Branch Map Locations"
              >
                {config.branches.map((branch) => {
                  const isActive = activeMapBranchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveMapBranchId(branch.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#113D2B] text-white'
                          : 'bg-[#F6F8F6] text-[#36423B] hover:text-[#113D2B]'
                      }`}
                    >
                      {branch.name.replace(' Branch', '')}
                    </button>
                  );
                })}
              </div>

              <iframe
                title={`Jalapadevi Water Solution Center — ${activeBranchObj?.name || 'Branch'} Map`}
                src={activeEmbedUrl}
                className="w-full h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="px-4 py-2.5 bg-white border-t border-[#DCE3DE] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#113D2B]">
                  {activeBranchObj
                    ? `${activeBranchObj.name}: ${activeBranchObj.address.replace(', Nepal', '')}`
                    : mapMeta.label}
                </span>
                <a
                  href={activeMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#D96B1B] hover:underline"
                >
                  Directions on Google Maps
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Unified Quotation & Contact Inquiry Form */}
          <div className="lg:col-span-6 bg-[#F8F9F7] border border-[#E2E8E4] rounded-lg p-6 sm:p-8 min-w-0">
            <h3 className="text-lg font-bold text-[#113D2B] mb-1">
              Request a Quotation / Send an Inquiry
            </h3>
            <p className="text-xs text-[#525E57] mb-5">
              Select your product, capacity, and preferred Kathmandu Valley showroom to submit a
              direct branch inquiry.
            </p>

            {submittedData ? (
              <div className="space-y-4">
                <div className="p-4 bg-white border border-[#DCE6E0] rounded-md flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#113D2B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#113D2B] mb-1">
                      Inquiry Submitted &amp; Ready for Instant Chat
                    </p>
                    <p className="text-xs text-[#36423B] leading-relaxed">
                      Your inquiry has been saved for our team to follow up. For the fastest
                      response, you can also send it immediately via WhatsApp or email ({config.email}).
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-white border border-[#E2E8E4] rounded-md text-xs text-[#141A16] break-words">
                  {submittedData.summary}
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(config.whatsappNumber, submittedData.summary)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Send on WhatsApp
                  </a>
                  <a
                    href={`mailto:${config.email}?subject=${encodeURIComponent(
                      'Product Quotation Inquiry - Jalapadevi Water Solution Center'
                    )}&body=${encodeURIComponent(submittedData.summary)}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#113D2B] bg-white border border-[#113D2B] hover:bg-[#F1F6F3] rounded-md transition-colors"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    Send via Email
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedData(null);
                      setMessage('');
                    }}
                    className="px-3 py-2.5 text-xs font-medium text-[#525E57] hover:text-[#141A16] cursor-pointer"
                  >
                    New Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {formError && (
                  <div className="p-3 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#36423B] mb-1">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#36423B] mb-1">
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-interest" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Product / System Interest
                  </label>
                  <select
                    id="contact-interest"
                    value={interest}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setInterest(nextName);
                      const matched = products.find((p) => p.name === nextName);
                      if (matched) setCapacity(matched.capacity);
                    }}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  >
                    <option value="Solar Water Heater (200L–400L)">
                      Solar Water Heater (200L–400L)
                    </option>
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-capacity" className="block text-xs font-semibold text-[#36423B] mb-1">
                      Capacity / Size
                    </label>
                    <input
                      id="contact-capacity"
                      type="text"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      placeholder="e.g. 250 Litres, 12 Ltrs., 100 LPH"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#36423B] mb-1">
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-branch" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Preferred Branch
                  </label>
                  <select
                    id="contact-branch"
                    value={preferredBranch}
                    onChange={(e) => setPreferredBranch(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  >
                    {config.branches.map((b) => {
                      const val = `${b.name} — ${b.address.replace(', Nepal', '')}`;
                      return (
                        <option key={b.id} value={val}>
                          {val}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Location &amp; Water / Site Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your delivery area, well/boring water notes, or preferred visit time..."
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded-md transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
