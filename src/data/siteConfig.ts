import { SiteConfig, CatalogSheet } from '../types/catalog';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  businessName: 'Jalapadevi Water Solution Center',
  nepaliName: 'जालपादेवी वाटर सोलुसन सेन्टर',
  tagline: 'Solar Water Heating & Water Purification Systems in Kathmandu Valley',
  heroHeadline: 'Reliable Solar Water Heaters & Pure Drinking Water Systems for Nepal',
  heroSubheadline:
    'Supplying evacuated-tube solar water heaters (200L to 400L), multi-stage RO+UV water purifiers, and well/boring filtration vessels across Kathmandu and Lalitpur.',
  email: 'jalapadevi@yahoo.com',
  websitePrinted: 'www.jalapawatersolutions.com.np',
  whatsappNumber: '9779851069392',
  whatsappNeedsConfirmation: false,
  primaryCallNumber: '+977-1-4439397',
  businessHours: 'Sunday – Friday: 9:30 AM – 6:00 PM (Call ahead for Saturday visits)',
  businessHoursNeedsConfirmation: false,
  googleMapsEmbedUrl: 'https://www.google.com/maps?q=27.6888486,85.2860739&hl=en&z=17&output=embed',
  branches: [
    {
      id: 'kathmandu',
      name: 'Kathmandu Branch',
      address: 'Sanogaucharan, Kathmandu, Nepal',
      phones: ['01-4439397', '01-4439392'],
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sanogaucharan,+Kathmandu,+Nepal',
    },
    {
      id: 'lalitpur',
      name: 'Lalitpur Branch',
      address: 'Guwarko, Lalitpur, Nepal',
      phones: ['01-5542568'],
      mobiles: ['9851069392', '9851021038'],
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Guwarko,+Lalitpur,+Nepal',
    },
    {
      id: 'kalanki',
      name: 'Kalanki Branch',
      address: 'National Business Trade Center (NBTC Mall), Kalanki, Kathmandu, Nepal',
      phones: [],
      mobiles: ['9851018233'],
      mapsUrl: 'https://maps.app.goo.gl/q2fGobCANh8YhLhK9',
    },
  ],
  aboutMission:
    'Jalapadevi Water Solution Center provides households, offices, and institutions in the Kathmandu Valley with dependable solar water heating systems and multi-stage drinking water purification equipment.',
  aboutCommitment:
    'From 200L–400L non-electric solar water heaters to domestic RO+UV units and commercial filtration vessels for well and boring water, every system is backed by manufacturer specifications and direct branch assistance.',
};

export const UPLOADED_CATALOG_SHEETS: CatalogSheet[] = [
  {
    id: 'sheet-solar-ro',
    title: 'Solar Water Heater & RO+UV Purifier Sheet',
    subtitle: 'Rising Solar Water Heater (200–400 Ltr.), Prime, Nova, PEAL & 1000 L/hr Plant Diagram',
    image: '/assets/aistudio/image_bff3f288.png',
  },
  {
    id: 'sheet-brand-vessels',
    title: 'Jalapadevi Main Brochure & Filtration Vessels',
    subtitle: 'Rising Water Heater, Glass Hood Chimney, Fiber, Metal & Stainless Steel Vessels',
    image: '/assets/aistudio/image_911bf0ad.png',
  },
  {
    id: 'sheet-wateriq-pricing',
    title: 'WATER IQ Domestic & Commercial Price List',
    subtitle: 'Grand, Micra, Swift, Opel, Flash, Jazz, Pure, Prime, Elite, Zenith, Dolphin & 50/100 LPH',
    image: '/assets/aistudio/image_ae2b216e.png',
  },
  {
    id: 'sheet-commercial-5stage',
    title: '5-Stage RO, LPH RO Plant 1000 & Fiber Vessel',
    subtitle: 'Manufacturer specifications, Philips UV mechanism & 1-Year Warranty overview',
    image: '/assets/aistudio/image_2da6ecfe.png',
  },
];

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function formatTelHref(rawPhone: string): string {
  let digits = rawPhone.replace(/\D/g, '');
  if (!digits) return 'tel:';
  if (digits.startsWith('977')) {
    digits = digits.slice(3);
  }
  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return `tel:+977${digits}`;
}
