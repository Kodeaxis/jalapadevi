import React, { useEffect, useState } from 'react';
import { X, Calendar, CheckCircle2, MessageCircle, Wrench } from 'lucide-react';
import { SiteConfig } from '../types/catalog';
import { SERVICES_LIST, ServiceItem } from '../data/servicesData';
import { buildWhatsAppUrl } from '../data/siteConfig';
import { submitCustomerInquiry } from '../services/firestoreService';
import { useAuth } from '../context/AuthContext';

interface ServiceBookingModalProps {
  isOpen: boolean;
  initialService: ServiceItem | null;
  config: SiteConfig;
  onClose: () => void;
}

export const ServiceBookingModal: React.FC<ServiceBookingModalProps> = ({
  isOpen,
  initialService,
  config,
  onClose,
}) => {
  const { user, profile } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceLocation, setServiceLocation] = useState('');
  const [selectedService, setSelectedService] = useState(SERVICES_LIST[0].title);
  const [systemType, setSystemType] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    setSubmittedSummary('');
    if (initialService) {
      setSelectedService(initialService.title);
    } else {
      setSelectedService(SERVICES_LIST[0].title);
    }
    setCustomerName((prev) => prev || profile?.displayName || user?.displayName || '');
    setPhone((prev) => prev || profile?.phone || '');
    setServiceLocation((prev) => prev || profile?.address || profile?.city || '');
  }, [isOpen, initialService, profile, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeServiceObj =
    SERVICES_LIST.find((s) => s.title === selectedService) || SERVICES_LIST[0];

  const todayIso = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[^\d+\-\s]/g, '').trim();

    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 7) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!serviceLocation.trim()) {
      setFormError('Please enter the service location / address.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please select a preferred service date.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    const whatsappMessage = [
      'Service Booking Request — Jalapadevi Water Solution Center',
      `Customer Name: ${customerName.trim()}`,
      `Phone Number: ${cleanedPhone}`,
      `Service Location: ${serviceLocation.trim()}`,
      `Selected Service: ${selectedService}`,
      `Product / System Type: ${systemType.trim() || 'Not specified'}`,
      `Preferred Service Date: ${preferredDate}`,
      `Problem Description: ${problemDescription.trim() || 'Routine cleaning / servicing'}`,
    ].join('\n');

    try {
      await submitCustomerInquiry({
        customerName: customerName.trim(),
        phone: cleanedPhone,
        email: profile?.email || user?.email || '',
        productId: activeServiceObj.id,
        productName: `Service Booking: ${selectedService}`,
        capacity: systemType.trim() || 'Service & Maintenance',
        branch: config.branches[0]?.name || 'Kathmandu Valley Service Team',
        location: serviceLocation.trim(),
        message: `Preferred Date: ${preferredDate} | Problem: ${
          problemDescription.trim() || 'Routine cleaning / servicing'
        }`,
        source: 'quote-modal',
        userId: user?.uid || '',
      });
    } catch {
      // Allow direct WhatsApp transmission even if offline or guest rules restrict write
    } finally {
      setSubmitting(false);
    }

    setSubmittedSummary(whatsappMessage);
  };

  const resetForm = () => {
    setSubmittedSummary('');
    setFormError('');
    setSystemType('');
    setProblemDescription('');
    setPreferredDate('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-booking-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-[#DCE3DE] rounded-lg shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#DCE3DE]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded bg-[#F1F6F3] border border-[#DCE3DE] flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-[#113D2B]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="service-booking-title"
                className="text-lg font-bold text-[#113D2B] truncate"
              >
                Book a Service
              </h2>
              <p className="text-xs text-[#525E57] truncate">
                Cleaning, servicing, maintenance, repair &amp; replacement request
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded text-[#525E57] hover:text-[#141A16] hover:bg-[#F1F6F3] transition-colors cursor-pointer shrink-0"
            aria-label="Close booking form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedSummary ? (
            <div className="space-y-5">
              <div className="p-4 bg-[#F6F8F6] border border-[#DCE3DE] rounded-md flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#113D2B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-base font-bold text-[#113D2B]">
                    Service Request Prepared
                  </h3>
                  <p className="text-sm text-[#36423B] mt-1 leading-relaxed">
                    Your booking details have been recorded. Send your request directly via WhatsApp
                    so our Kathmandu Valley service team can confirm the technician schedule.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-[#F8F9F7] border border-[#E2E8E4] rounded-md text-xs sm:text-sm text-[#141A16] whitespace-pre-line leading-relaxed">
                {submittedSummary}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={buildWhatsAppUrl(config.whatsappNumber, submittedSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Send Request on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-3 text-sm font-semibold text-[#113D2B] bg-white border border-[#DCE3DE] hover:border-[#113D2B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Book Another Service
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-3 text-sm font-medium text-[#525E57] hover:text-[#141A16] cursor-pointer"
                >
                  Close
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
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-semibold text-[#36423B] mb-1"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-semibold text-[#36423B] mb-1"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-location"
                    className="block text-xs font-semibold text-[#36423B] mb-1"
                  >
                    Service Location *
                  </label>
                  <input
                    id="booking-location"
                    type="text"
                    required
                    value={serviceLocation}
                    onChange={(e) => setServiceLocation(e.target.value)}
                    placeholder="e.g. Sanogaucharan, Guwarko, Kalanki"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-semibold text-[#36423B] mb-1"
                  >
                    Preferred Service Date *
                  </label>
                  <div className="relative">
                    <input
                      id="booking-date"
                      type="date"
                      required
                      min={todayIso}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold text-[#36423B] mb-1"
                >
                  Select Service *
                </label>
                <select
                  id="booking-service"
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                >
                  {SERVICES_LIST.map((srv) => (
                    <option key={srv.id} value={srv.title}>
                      {srv.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-system-type"
                  className="block text-xs font-semibold text-[#36423B] mb-1"
                >
                  Product / System Type
                </label>
                <input
                  id="booking-system-type"
                  type="text"
                  value={systemType}
                  onChange={(e) => setSystemType(e.target.value)}
                  placeholder={activeServiceObj.systemTypePlaceholder}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-problem"
                  className="block text-xs font-semibold text-[#36423B] mb-1"
                >
                  Problem Description
                </label>
                <textarea
                  id="booking-problem"
                  rows={3}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Describe what servicing, cleaning, repair, or replacement is needed..."
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="inline-flex items-center gap-1.5 text-xs text-[#525E57]">
                  <Calendar className="w-3.5 h-3.5 text-[#113D2B]" aria-hidden="true" />
                  Technician timing confirmed via phone or WhatsApp
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-sm font-semibold text-[#36423B] bg-white border border-[#DCE3DE] hover:border-[#113D2B] rounded transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {submitting ? 'Submitting...' : 'Submit Service Request'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
