import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import {
  Category,
  CustomerInquiry,
  InquiryStatus,
  Product,
  SiteConfig,
  WebsitePost,
} from '../types/catalog';
import { INITIAL_PRODUCTS } from '../data/catalogData';
import { DEFAULT_SITE_CONFIG } from '../data/siteConfig';
import {
  clampStr,
  sanitizeCategoryPayload,
  sanitizeInquiryCreatePayload,
  sanitizePostPayload,
  sanitizeProductPayload,
  sanitizeSiteConfigPayload,
} from '../utils/validation';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'solar-water-heaters',
    name: 'Solar Water Heaters',
    slug: 'solar-water-heaters',
    description: 'Rising SS304 (200L–350L) and IQ 5G (200L–400L) evacuated-tube solar water heating systems.',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'domestic-water-purifiers',
    name: 'Domestic Water Purifiers',
    slug: 'domestic-water-purifiers',
    description: 'WATER IQ and The Rising household RO+UV+UF drinking water purification units.',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'commercial-ro-plants',
    name: 'Commercial RO Plants',
    slug: 'commercial-ro-plants',
    description: '50 LPH, 100 LPH, and 1000 LPH commercial reverse osmosis plants for institutions.',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'pressure-vessels-home',
    name: 'Pressure Vessels & Home',
    slug: 'pressure-vessels-home',
    description: 'Fiber, metal, and stainless steel well/boring filtration vessels and kitchen chimneys.',
    active: true,
    sortOrder: 4,
  },
];

// --- Public Realtime Listeners ---

const RETIRED_PRODUCT_IMAGE_PATHS = new Set([
  '/assets/products/peal_ro_uv.jpg',
  '/assets/products/nova_ro_uv.jpg',
  '/assets/products/wateriq_prime.jpg',
  '/assets/products/wateriq_5_stage.jpg',
  '/assets/products/wateriq_elite.jpg',
  '/assets/products/glass_hood_chimney.jpg',
  '/assets/products/solar_diagram_system.jpg',
  '/assets/products/solar_tube_cutaway.jpg',
  '/assets/products/iq_5g_solar_collector.svg',
  '/assets/products/wateriq_grand.jpg',
  '/assets/products/wateriq_micra.jpg',
  '/assets/products/wateriq_opel.jpg',
  '/assets/products/wateriq_pure.jpg',
  '/assets/products/wateriq_zenith.jpg',
  '/assets/products/wateriq_dolphin.jpg',
  '/assets/products/wateriq_1000_lph.jpg',
  '/assets/products/fiber_vessels.jpg',
  '/assets/products/metal_vessels.jpg',
  '/assets/products/ss_vessels.jpg',
]);

export function subscribePublicProducts(
  onData: (products: Product[], fromCloud: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'products';
  const q = query(collection(db, path), where('published', '==', true), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData([], false);
        return;
      }
      const list = snapshot.docs.map((d) => {
        const data = d.data() as Product;
        const fallback = INITIAL_PRODUCTS.find((p) => p.id === data.id);
        const resolvedImage =
          !data.image || RETIRED_PRODUCT_IMAGE_PATHS.has(data.image)
            ? fallback?.image || data.image
            : data.image;
        const resolvedSecondaryImages = Array.isArray(data.secondaryImages)
          ? data.secondaryImages.filter((img) => img && !RETIRED_PRODUCT_IMAGE_PATHS.has(img))
          : undefined;
        return {
          ...data,
          image: resolvedImage,
          ...(resolvedSecondaryImages !== undefined
            ? { secondaryImages: resolvedSecondaryImages }
            : {}),
        };
      });
      list.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
      onData(list, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export function subscribePublicCategories(
  onData: (categories: Category[], fromCloud: boolean) => void
): () => void {
  const path = 'categories';
  const q = query(collection(db, path), where('active', '==', true), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(INITIAL_CATEGORIES, false);
        return;
      }
      const list = snapshot.docs.map((d) => d.data() as Category);
      list.sort((a, b) => (a.sortOrder ?? 10) - (b.sortOrder ?? 10));
      onData(list, true);
    },
    () => {
      onData(INITIAL_CATEGORIES, false);
    }
  );
}

export function subscribePublicPosts(
  onData: (posts: WebsitePost[]) => void
): () => void {
  const path = 'posts';
  const q = query(collection(db, path), where('published', '==', true), limit(20));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as WebsitePost);
      list.sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''));
      onData(list);
    },
    () => {
      onData([]);
    }
  );
}

export function subscribeSiteConfig(
  onData: (config: SiteConfig, fromCloud: boolean) => void
): () => void {
  const path = 'settings/siteConfig';
  return onSnapshot(
    doc(db, 'settings', 'siteConfig'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SITE_CONFIG, false);
        return;
      }
      const data = snap.data() as SiteConfig;
      onData({ ...DEFAULT_SITE_CONFIG, ...data }, true);
    },
    () => {
      onData(DEFAULT_SITE_CONFIG, false);
    }
  );
}

// --- Admin Queries (Authenticated & Verified Admin Only) ---

export async function fetchAllAdminProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    const list = snap.docs.map((d) => {
      const data = d.data() as Product;
      const fallback = INITIAL_PRODUCTS.find((p) => p.id === data.id);
      const resolvedImage =
        !data.image || RETIRED_PRODUCT_IMAGE_PATHS.has(data.image)
          ? fallback?.image || data.image
          : data.image;
      const resolvedSecondaryImages = Array.isArray(data.secondaryImages)
        ? data.secondaryImages.filter((img) => img && !RETIRED_PRODUCT_IMAGE_PATHS.has(img))
        : undefined;
      return {
        ...data,
        image: resolvedImage,
        ...(resolvedSecondaryImages !== undefined
          ? { secondaryImages: resolvedSecondaryImages }
          : {}),
      };
    });
    list.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdminCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    const list = snap.docs.map((d) => d.data() as Category);
    list.sort((a, b) => (a.sortOrder ?? 10) - (b.sortOrder ?? 10));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdminPosts(): Promise<WebsitePost[]> {
  const path = 'posts';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    const list = snap.docs.map((d) => d.data() as WebsitePost);
    list.sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdminInquiries(): Promise<CustomerInquiry[]> {
  const path = 'inquiries';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    const list = snap.docs.map((d) => d.data() as CustomerInquiry);
    list.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds ?? 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds ?? 0;
      return tb - ta;
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCustomerOwnInquiries(uid: string): Promise<CustomerInquiry[]> {
  const path = 'inquiries';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', uid), limit(50))
    );
    const list = snap.docs.map((d) => d.data() as CustomerInquiry);
    list.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds ?? 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds ?? 0;
      return tb - ta;
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Admin Mutations ---

export async function saveProductToCloud(
  product: Partial<Product> & { id: string },
  isNew: boolean
): Promise<Product> {
  const clean = sanitizeProductPayload(product);
  const path = `products/${clean.id}`;
  const refDoc = doc(db, 'products', clean.id);
  try {
    const existing = await getDoc(refDoc);
    if (isNew || !existing.exists()) {
      await setDoc(refDoc, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = existing.data();
      await updateDoc(refDoc, {
        ...clean,
        createdAt: existingData?.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductFromCloud(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCategoryToCloud(category: Category, isNew: boolean): Promise<Category> {
  const clean = sanitizeCategoryPayload(category);
  const path = `categories/${clean.id}`;
  const refDoc = doc(db, 'categories', clean.id);
  try {
    const existing = await getDoc(refDoc);
    if (isNew || !existing.exists()) {
      await setDoc(refDoc, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = existing.data();
      await updateDoc(refDoc, {
        ...clean,
        createdAt: existingData?.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategoryFromCloud(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePostToCloud(post: WebsitePost, isNew: boolean): Promise<WebsitePost> {
  const clean = sanitizePostPayload(post);
  const path = `posts/${clean.id}`;
  const refDoc = doc(db, 'posts', clean.id);
  try {
    const existing = await getDoc(refDoc);
    if (isNew || !existing.exists()) {
      await setDoc(refDoc, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = existing.data();
      await updateDoc(refDoc, {
        ...clean,
        createdAt: existingData?.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePostFromCloud(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteConfigToCloud(config: SiteConfig): Promise<SiteConfig> {
  const clean = sanitizeSiteConfigPayload(config);
  const path = 'settings/siteConfig';
  try {
    await setDoc(doc(db, 'settings', 'siteConfig'), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateInquiryStatusInCloud(
  inquiryId: string,
  status: InquiryStatus,
  adminNotes = ''
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      adminNotes: clampStr(adminNotes, 1500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryFromCloud(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Public Customer Inquiry Submission ---

export async function submitCustomerInquiry(
  input: Omit<CustomerInquiry, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<CustomerInquiry> {
  const clean = sanitizeInquiryCreatePayload(input);
  const path = `inquiries/${clean.id}`;
  try {
    await setDoc(doc(db, 'inquiries', clean.id), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- One-Click Admin Seed (Explicit Admin Action Only) ---

export async function seedVerifiedCatalogToFirestore(
  existingSiteConfig: SiteConfig = DEFAULT_SITE_CONFIG
): Promise<{ productsSeeded: number; categoriesSeeded: number }> {
  // Batch in chunks <= 20 to stay well within Firestore batch limits
  const categories = INITIAL_CATEGORIES.map(sanitizeCategoryPayload);
  const batch1 = writeBatch(db);

  for (const cat of categories) {
    batch1.set(doc(db, 'categories', cat.id), {
      ...cat,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch1.set(doc(db, 'settings', 'siteConfig'), {
    ...sanitizeSiteConfigPayload(existingSiteConfig),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch1.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories,settings/siteConfig');
  }

  const batch2 = writeBatch(db);
  INITIAL_PRODUCTS.forEach((rawProd, idx) => {
    const matchedCat = categories.find((c) => c.name === rawProd.series);
    const clean = sanitizeProductPayload({
      ...rawProd,
      categoryId: matchedCat?.id || '',
      published: true,
      availabilityStatus: 'In Stock',
      sortOrder: idx + 1,
    });
    batch2.set(doc(db, 'products', clean.id), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch2.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }

  return {
    productsSeeded: INITIAL_PRODUCTS.length,
    categoriesSeeded: categories.length,
  };
}
