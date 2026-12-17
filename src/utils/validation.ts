import { Product, ProductSpec, CapacityPrice, SiteConfig, Category, WebsitePost, CustomerInquiry, AvailabilityStatus, InquiryStatus } from '../types/catalog';

// Synchronized verbatim with firebase-blueprint.json constraints
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  PRODUCT_NAME_MAX: 160,
  SERIES_MAX: 100,
  BRAND_MAX: 100,
  CAPACITY_MAX: 120,
  PRICE_TEXT_MAX: 80,
  URL_MAX: 1000,
  CATALOG_LABEL_MAX: 200,
  SHORT_SUMMARY_MAX: 500,
  DESCRIPTION_MAX: 4000,
  TANK_SPEC_MAX: 250,
  WARRANTY_MAX: 300,
  AVAILABILITY_STATUSES: [
    'In Stock',
    'Made to Order',
    'Limited Stock',
    'Pre-Order',
    'Out of Stock',
  ] as AvailabilityStatus[],
  INQUIRY_STATUSES: [
    'New',
    'Contacted',
    'Follow-up',
    'Converted',
    'Closed',
  ] as InquiryStatus[],
  SECONDARY_IMAGES_MAX: 10,
  BENEFITS_MAX: 20,
  SPECS_MAX: 30,
  CAPACITY_PRICES_MAX: 10,
  NEEDS_CONFIRMATION_MAX: 10,
  CATEGORY_NAME_MAX: 100,
  CATEGORY_DESC_MAX: 400,
  POST_TITLE_MAX: 160,
  POST_DESC_MAX: 3000,
  POST_DATE_MAX: 20,
  POST_CTA_MAX: 60,
  CUSTOMER_NAME_MAX: 100,
  PHONE_MIN: 7,
  PHONE_MAX: 30,
  EMAIL_MAX: 120,
  BRANCH_STR_MAX: 200,
  LOCATION_MAX: 200,
  MESSAGE_MAX: 1500,
  DISPLAY_NAME_MAX: 120,
  CITY_MAX: 120,
  ADDRESS_MAX: 240,
} as const;

export function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, BLUEPRINT_LIMITS.ID_MAX);
  if (cleaned && BLUEPRINT_LIMITS.ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

export function clampStr(val: unknown, max: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

export function isValidHttpOrAssetUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeProductPayload(p: Partial<Product> & { id: string; sortOrder?: number }): Omit<Product, 'specifications' | 'benefits' | 'capacityPrices' | 'needsConfirmation' | 'secondaryImages'> & {
  specifications: ProductSpec[];
  benefits: string[];
  capacityPrices: CapacityPrice[];
  needsConfirmation: string[];
  secondaryImages: string[];
  categoryId: string;
  description: string;
  innerTankSpec: string;
  outerTankSpec: string;
  vacuumTubeSpec: string;
  availabilityStatus: AvailabilityStatus;
  published: boolean;
  featured: boolean;
  sortOrder: number;
} {
  const id = sanitizeId(p.id, 'prod');
  const rawStatus = p.availabilityStatus;
  const availabilityStatus: AvailabilityStatus = BLUEPRINT_LIMITS.AVAILABILITY_STATUSES.includes(
    rawStatus as AvailabilityStatus
  )
    ? (rawStatus as AvailabilityStatus)
    : 'In Stock';

  const specs = Array.isArray(p.specifications)
    ? p.specifications
        .slice(0, BLUEPRINT_LIMITS.SPECS_MAX)
        .filter((s) => s && typeof s.label === 'string' && typeof s.value === 'string')
        .map((s) => ({
          label: clampStr(s.label, 120),
          value: clampStr(s.value, 400),
          ...(s.needsConfirmation ? { needsConfirmation: true } : {}),
        }))
    : [];

  const capPrices = Array.isArray(p.capacityPrices)
    ? p.capacityPrices
        .slice(0, BLUEPRINT_LIMITS.CAPACITY_PRICES_MAX)
        .filter((c) => c && typeof c.capacity === 'string' && typeof c.price === 'string')
        .map((c) => ({
          capacity: clampStr(c.capacity, 80),
          price: clampStr(c.price, 80),
          ...(c.needsConfirmation ? { needsConfirmation: true } : {}),
        }))
    : [];

  const benefits = Array.isArray(p.benefits)
    ? p.benefits
        .slice(0, BLUEPRINT_LIMITS.BENEFITS_MAX)
        .map((b) => clampStr(b, 300))
        .filter(Boolean)
    : [];

  const secondaryImages = Array.isArray(p.secondaryImages)
    ? p.secondaryImages
        .slice(0, BLUEPRINT_LIMITS.SECONDARY_IMAGES_MAX)
        .map((img) => clampStr(img, BLUEPRINT_LIMITS.URL_MAX))
        .filter((img) => Boolean(img) && isValidHttpOrAssetUrl(img))
    : [];

  const needsConfirmation = Array.isArray(p.needsConfirmation)
    ? p.needsConfirmation
        .slice(0, BLUEPRINT_LIMITS.NEEDS_CONFIRMATION_MAX)
        .map((n) => clampStr(n, 300))
        .filter(Boolean)
    : [];

  const mainImg = clampStr(p.image || '', BLUEPRINT_LIMITS.URL_MAX);
  const srcCatalogImg = clampStr(p.sourceCatalogImage || '', BLUEPRINT_LIMITS.URL_MAX);

  return {
    id,
    name: clampStr(p.name || 'Untitled Product', BLUEPRINT_LIMITS.PRODUCT_NAME_MAX) || 'Untitled Product',
    series: clampStr(p.series || 'Domestic Water Purifiers', BLUEPRINT_LIMITS.SERIES_MAX) || 'Domestic Water Purifiers',
    categoryId: clampStr(p.categoryId || '', BLUEPRINT_LIMITS.ID_MAX),
    brand: clampStr(p.brand || 'Jalapadevi', BLUEPRINT_LIMITS.BRAND_MAX) || 'Jalapadevi',
    capacity: clampStr(p.capacity || '', BLUEPRINT_LIMITS.CAPACITY_MAX),
    priceText: clampStr(p.priceText || 'Request Quotation', BLUEPRINT_LIMITS.PRICE_TEXT_MAX) || 'Request Quotation',
    priceConfirmed: Boolean(p.priceConfirmed),
    image: isValidHttpOrAssetUrl(mainImg) ? mainImg : '',
    secondaryImages,
    sourceCatalogImage: isValidHttpOrAssetUrl(srcCatalogImg) ? srcCatalogImg : '',
    sourceCatalogLabel: clampStr(p.sourceCatalogLabel || '', BLUEPRINT_LIMITS.CATALOG_LABEL_MAX),
    shortSummary: clampStr(p.shortSummary || '', BLUEPRINT_LIMITS.SHORT_SUMMARY_MAX),
    description: clampStr(p.description || p.shortSummary || '', BLUEPRINT_LIMITS.DESCRIPTION_MAX),
    innerTankSpec: clampStr(p.innerTankSpec || '', BLUEPRINT_LIMITS.TANK_SPEC_MAX),
    outerTankSpec: clampStr(p.outerTankSpec || '', BLUEPRINT_LIMITS.TANK_SPEC_MAX),
    vacuumTubeSpec: clampStr(p.vacuumTubeSpec || '', BLUEPRINT_LIMITS.TANK_SPEC_MAX),
    specifications: specs,
    benefits,
    warranty: clampStr(p.warranty || '', BLUEPRINT_LIMITS.WARRANTY_MAX),
    warrantyConfirmed: Boolean(p.warrantyConfirmed),
    needsConfirmation,
    capacityPrices: capPrices,
    availabilityStatus,
    published: p.published !== false,
    featured: Boolean(p.featured),
    sortOrder: typeof p.sortOrder === 'number' && Number.isFinite(p.sortOrder) ? p.sortOrder : 100,
  };
}

export function sanitizeCategoryPayload(c: Category): Category {
  const id = sanitizeId(c.id || c.slug || c.name, 'cat');
  return {
    id,
    name: clampStr(c.name, BLUEPRINT_LIMITS.CATEGORY_NAME_MAX) || 'General',
    slug: sanitizeId(c.slug || c.name, 'cat').slice(0, BLUEPRINT_LIMITS.CATEGORY_NAME_MAX),
    description: clampStr(c.description || '', BLUEPRINT_LIMITS.CATEGORY_DESC_MAX),
    active: c.active !== false,
    sortOrder: typeof c.sortOrder === 'number' && Number.isFinite(c.sortOrder) ? c.sortOrder : 10,
  };
}

export function sanitizePostPayload(post: WebsitePost): WebsitePost {
  const id = sanitizeId(post.id || post.title, 'post');
  const banner = clampStr(post.bannerUrl || '', BLUEPRINT_LIMITS.URL_MAX);
  return {
    id,
    title: clampStr(post.title, BLUEPRINT_LIMITS.POST_TITLE_MAX) || 'Announcement',
    description: clampStr(post.description, BLUEPRINT_LIMITS.POST_DESC_MAX) || 'Details coming soon.',
    bannerUrl: isValidHttpOrAssetUrl(banner) ? banner : '',
    publishDate: clampStr(post.publishDate || new Date().toISOString().slice(0, 10), BLUEPRINT_LIMITS.POST_DATE_MAX),
    published: Boolean(post.published),
    ctaLabel: clampStr(post.ctaLabel || '', BLUEPRINT_LIMITS.POST_CTA_MAX),
    ctaProductId: clampStr(post.ctaProductId || '', BLUEPRINT_LIMITS.ID_MAX),
  };
}

export function sanitizeSiteConfigPayload(cfg: SiteConfig): SiteConfig {
  return {
    businessName: clampStr(cfg.businessName, 160) || 'Jalapadevi Water Solution Center',
    nepaliName: clampStr(cfg.nepaliName, 160),
    tagline: clampStr(cfg.tagline, 250),
    heroHeadline: clampStr(cfg.heroHeadline, 240) || 'Reliable Solar Water Heaters & Pure Drinking Water Systems for Nepal',
    heroSubheadline: clampStr(cfg.heroSubheadline, 600),
    email: clampStr(cfg.email, 120) || 'jalapadevi@yahoo.com',
    websitePrinted: clampStr(cfg.websitePrinted, 160),
    whatsappNumber: clampStr(cfg.whatsappNumber.replace(/\D/g, ''), 25) || '9779851069392',
    whatsappNeedsConfirmation: Boolean(cfg.whatsappNeedsConfirmation),
    primaryCallNumber: clampStr(cfg.primaryCallNumber, 30) || '+977-1-4439397',
    businessHours: clampStr(cfg.businessHours, 160),
    businessHoursNeedsConfirmation: Boolean(cfg.businessHoursNeedsConfirmation),
    googleMapsEmbedUrl: isValidHttpOrAssetUrl(clampStr(cfg.googleMapsEmbedUrl, 1000))
      ? clampStr(cfg.googleMapsEmbedUrl, 1000)
      : '',
    branches: Array.isArray(cfg.branches) ? cfg.branches.slice(0, 10) : [],
    aboutMission: clampStr(cfg.aboutMission, 1200),
    aboutCommitment: clampStr(cfg.aboutCommitment, 1200),
  };
}

export function sanitizeInquiryCreatePayload(
  input: Omit<CustomerInquiry, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Omit<CustomerInquiry, 'createdAt' | 'updatedAt'> {
  const id = sanitizeId(`inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, 'inq');
  return {
    id,
    customerName: clampStr(input.customerName, BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX) || 'Customer',
    phone: clampStr(input.phone, BLUEPRINT_LIMITS.PHONE_MAX),
    email: clampStr(input.email || '', BLUEPRINT_LIMITS.EMAIL_MAX),
    productId: clampStr(input.productId || '', BLUEPRINT_LIMITS.ID_MAX),
    productName: clampStr(input.productName || 'General Inquiry', BLUEPRINT_LIMITS.PRODUCT_NAME_MAX) || 'General Inquiry',
    capacity: clampStr(input.capacity || '', BLUEPRINT_LIMITS.CAPACITY_MAX),
    branch: clampStr(input.branch || '', BLUEPRINT_LIMITS.BRANCH_STR_MAX),
    location: clampStr(input.location || '', BLUEPRINT_LIMITS.LOCATION_MAX),
    message: clampStr(input.message || '', BLUEPRINT_LIMITS.MESSAGE_MAX),
    source: input.source === 'quote-modal' ? 'quote-modal' : 'contact-form',
    status: 'New',
    userId: clampStr(input.userId || '', BLUEPRINT_LIMITS.ID_MAX),
  };
}
