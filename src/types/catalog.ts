export type ProductSeries = string;

export type AvailabilityStatus =
  | 'In Stock'
  | 'Made to Order'
  | 'Limited Stock'
  | 'Pre-Order'
  | 'Out of Stock';

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Follow-up'
  | 'Converted'
  | 'Closed';

export type UserRole = 'customer' | 'admin';

export interface ProductSpec {
  label: string;
  value: string;
  needsConfirmation?: boolean;
}

export interface CapacityPrice {
  capacity: string;
  price: string;
  needsConfirmation?: boolean;
}

export interface Product {
  id: string;
  name: string;
  series: ProductSeries;
  categoryId?: string;
  brand: string;
  capacity: string;
  priceText: string;
  priceConfirmed: boolean;
  image: string;
  secondaryImages?: string[];
  sourceCatalogImage: string;
  sourceCatalogLabel: string;
  shortSummary: string;
  description?: string;
  innerTankSpec?: string;
  outerTankSpec?: string;
  vacuumTubeSpec?: string;
  specifications: ProductSpec[];
  benefits: string[];
  warranty: string;
  warrantyConfirmed: boolean;
  needsConfirmation?: string[];
  capacityPrices?: CapacityPrice[];
  availabilityStatus?: AvailabilityStatus;
  published?: boolean;
  featured?: boolean;
  sortOrder?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  active: boolean;
  sortOrder: number;
}

export interface WebsitePost {
  id: string;
  title: string;
  description: string;
  bannerUrl: string;
  publishDate: string;
  published: boolean;
  ctaLabel: string;
  ctaProductId: string;
}

export interface CustomerInquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  productId: string;
  productName: string;
  capacity: string;
  branch: string;
  location: string;
  message: string;
  source: 'contact-form' | 'quote-modal';
  status: InquiryStatus;
  adminNotes?: string;
  userId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  city: string;
  address: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BranchInfo {
  id: string;
  name: string;
  address: string;
  phones: string[];
  mobiles?: string[];
  mapsUrl?: string;
}

export interface SiteConfig {
  businessName: string;
  nepaliName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  email: string;
  websitePrinted: string;
  whatsappNumber: string; // Digits only with country code, e.g. 9779851069392
  whatsappNeedsConfirmation: boolean;
  primaryCallNumber: string;
  businessHours: string;
  businessHoursNeedsConfirmation: boolean;
  googleMapsEmbedUrl: string;
  branches: BranchInfo[];
  aboutMission: string;
  aboutCommitment: string;
}

export interface CatalogSheet {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}
