/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DEFAULT_SITE_CONFIG } from './data/siteConfig';
import { INITIAL_PRODUCTS } from './data/catalogData';
import { Category, Product, SiteConfig, WebsitePost } from './types/catalog';
import {
  INITIAL_CATEGORIES,
  subscribePublicCategories,
  subscribePublicPosts,
  subscribePublicProducts,
  subscribeSiteConfig,
} from './services/firestoreService';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SolarShowcaseSection } from './components/SolarShowcaseSection';
import { CatalogSection } from './components/CatalogSection';
import { WebsitePostsSection } from './components/WebsitePostsSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { AboutSection } from './components/AboutSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection, InquiryPreset } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ServicesSection } from './components/ServicesSection';
import { ServicesPage } from './components/ServicesPage';
import { ServiceBookingModal } from './components/ServiceBookingModal';
import { ServiceItem } from './data/servicesData';
import { AuthPages, AuthViewMode } from './components/auth/AuthPages';
import { CustomerProfilePage } from './components/auth/CustomerProfilePage';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppView = 'site' | 'services' | AuthViewMode | 'profile' | 'admin';

function resolveInitialView(): { view: AppView; oobCode: string; actionMode: string } {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode') || '';
  const oobCode = params.get('oobCode') || '';
  if (mode === 'resetPassword' && oobCode) {
    return { view: 'reset-password', oobCode, actionMode: mode };
  }
  if (mode === 'verifyEmail' && oobCode) {
    return { view: 'login', oobCode, actionMode: mode };
  }

  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'services') return { view: 'services', oobCode: '', actionMode: '' };
  if (hash === 'login') return { view: 'login', oobCode: '', actionMode: '' };
  if (hash === 'signup') return { view: 'signup', oobCode: '', actionMode: '' };
  if (hash === 'forgot-password') return { view: 'forgot-password', oobCode: '', actionMode: '' };
  if (hash === 'reset-password') return { view: 'reset-password', oobCode: '', actionMode: '' };
  if (hash === 'profile') return { view: 'profile', oobCode: '', actionMode: '' };
  if (hash === 'admin') return { view: 'admin', oobCode: '', actionMode: '' };
  return { view: 'site', oobCode: '', actionMode: '' };
}

export default function App() {
  const { user, profile, isVerifiedAdmin } = useAuth();
  const initialRoute = resolveInitialView();

  const [view, setView] = useState<AppView>(initialRoute.view);
  const [oobCode] = useState(initialRoute.oobCode);
  const [actionMode] = useState(initialRoute.actionMode);

  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [cloudSiteConfigLoaded, setCloudSiteConfigLoaded] = useState(false);

  const [cloudProducts, setCloudProducts] = useState<Product[]>([]);
  const [cloudCatalogActive, setCloudCatalogActive] = useState(false);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [posts, setPosts] = useState<WebsitePost[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [inquiryPreset, setInquiryPreset] = useState<InquiryPreset | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingService, setBookingService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    const unsubConfig = subscribeSiteConfig((nextCfg, fromCloud) => {
      setConfig(nextCfg);
      setCloudSiteConfigLoaded(fromCloud);
    });
    const unsubProducts = subscribePublicProducts((list, fromCloud) => {
      setCloudProducts(list);
      setCloudCatalogActive(fromCloud);
    });
    const unsubCategories = subscribePublicCategories((cats) => {
      setCategories(cats);
    });
    const unsubPosts = subscribePublicPosts((postList) => {
      setPosts(postList);
    });

    return () => {
      unsubConfig();
      unsubProducts();
      unsubCategories();
      unsubPosts();
    };
  }, []);

  const navigateTo = (next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Use Firestore live products once seeded/configured, otherwise fall back cleanly to INITIAL_PRODUCTS
  const products =
    cloudCatalogActive || cloudSiteConfigLoaded ? cloudProducts : INITIAL_PRODUCTS;

  const risingProduct =
    products.find((p) => p.id === 'rising-solar-water-heater') ||
    INITIAL_PRODUCTS[0];
  const iq5gProduct =
    products.find((p) => p.id === 'iq-5g-solar-water-heater') ||
    INITIAL_PRODUCTS[1] ||
    risingProduct;

  const scrollToSection = (id: string) => {
    const attemptScroll = () => {
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };
    if (view !== 'site') {
      setView('site');
      window.setTimeout(attemptScroll, 80);
    } else {
      attemptScroll();
    }
  };

  const openBookingModal = (service: ServiceItem | null = null) => {
    setBookingService(service);
    setBookingModalOpen(true);
  };

  const openQuoteFor = (product: Product | null, capacity?: string) => {
    const chosen = product || risingProduct;
    setInquiryPreset({
      productName: chosen.name,
      capacity: capacity || chosen.capacity,
      nonce: Date.now(),
    });
    scrollToSection('contact');
  };

  // Render Dedicated Auth Pages
  if (
    view === 'login' ||
    view === 'signup' ||
    view === 'forgot-password' ||
    view === 'reset-password'
  ) {
    return (
      <AuthPages
        mode={view}
        businessName={config.businessName}
        oobCode={oobCode}
        actionMode={actionMode}
        onChangeMode={(next) => navigateTo(next)}
        onSuccessRedirect={(target) => navigateTo(target)}
        onBackToSite={() => navigateTo('site')}
      />
    );
  }

  // Render Customer Profile Page
  if (view === 'profile') {
    if (!user) {
      return (
        <AuthPages
          mode="login"
          businessName={config.businessName}
          onChangeMode={(next) => navigateTo(next)}
          onSuccessRedirect={(target) => navigateTo(target)}
          onBackToSite={() => navigateTo('site')}
        />
      );
    }
    return (
      <CustomerProfilePage
        businessName={config.businessName}
        onBackToSite={() => navigateTo('site')}
        onOpenAdmin={() => navigateTo('admin')}
        onOpenResetPassword={() => navigateTo('reset-password')}
      />
    );
  }

  // Render Full Admin Dashboard (protected inside AdminDashboard & Firestore Rules)
  if (view === 'admin') {
    return (
      <AdminDashboard
        siteConfig={config}
        onSiteConfigSaved={(next) => setConfig(next)}
        onBackToSite={() => navigateTo('site')}
        onOpenLogin={() => navigateTo('login')}
      />
    );
  }

  // Render Dedicated Services Page
  if (view === 'services') {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#141A16]">
        <Navbar
          businessName={config.businessName}
          isSignedIn={Boolean(user)}
          isVerifiedAdmin={isVerifiedAdmin}
          userLabel={profile?.displayName || user?.displayName || undefined}
          activeView="services"
          onRequestQuote={() => openQuoteFor(risingProduct)}
          onOpenServices={() => navigateTo('services')}
          onNavigateSection={(sectionId) => scrollToSection(sectionId)}
          onOpenAuth={() => navigateTo(user ? 'profile' : 'login')}
          onOpenAdmin={() => navigateTo('admin')}
        />

        <main className="flex-1">
          <ServicesPage
            config={config}
            onBookService={(srv) => openBookingModal(srv)}
            onBackToHome={() => navigateTo('site')}
            onExploreProducts={() => scrollToSection('products')}
          />
        </main>

        <Footer
          config={config}
          onOpenServices={() => navigateTo('services')}
          onNavigateSection={(sectionId) => scrollToSection(sectionId)}
          onOpenAdmin={() => {
            if (isVerifiedAdmin) {
              navigateTo('admin');
            } else if (user) {
              navigateTo('profile');
            } else {
              navigateTo('login');
            }
          }}
        />

        <ServiceBookingModal
          isOpen={bookingModalOpen}
          initialService={bookingService}
          config={config}
          onClose={() => setBookingModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#141A16]">
      <Navbar
        businessName={config.businessName}
        isSignedIn={Boolean(user)}
        isVerifiedAdmin={isVerifiedAdmin}
        userLabel={profile?.displayName || user?.displayName || undefined}
        activeView="site"
        onRequestQuote={() => openQuoteFor(risingProduct)}
        onOpenServices={() => navigateTo('services')}
        onNavigateSection={(sectionId) => scrollToSection(sectionId)}
        onOpenAuth={() => navigateTo(user ? 'profile' : 'login')}
        onOpenAdmin={() => navigateTo('admin')}
      />

      <main className="flex-1">
        <HeroSection
          config={config}
          onExploreProducts={() => scrollToSection('products')}
          onContactUs={() => scrollToSection('contact')}
        />

        <SolarShowcaseSection
          risingProduct={risingProduct}
          iq5gProduct={iq5gProduct}
          config={config}
          onInquireProduct={(product, capacity) => openQuoteFor(product, capacity)}
          onViewDetails={(product) => setSelectedProduct(product)}
        />

        <CatalogSection
          products={products}
          categories={categories}
          config={config}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onInquireProduct={(product) => openQuoteFor(product)}
        />

        <ServicesSection
          config={config}
          variant="section"
          onBookService={(srv) => openBookingModal(srv)}
          onOpenServicesPage={() => navigateTo('services')}
        />

        <WebsitePostsSection
          posts={posts}
          products={products}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onInquire={() => openQuoteFor(risingProduct)}
        />

        <WhyChooseSection
          config={config}
          onRequestQuote={() => openQuoteFor(risingProduct)}
        />

        <AboutSection config={config} />

        <FaqSection config={config} />

        <ContactSection
          config={config}
          products={products}
          inquiryPreset={inquiryPreset}
        />
      </main>

      <Footer
        config={config}
        onOpenServices={() => navigateTo('services')}
        onNavigateSection={(sectionId) => scrollToSection(sectionId)}
        onOpenAdmin={() => {
          if (isVerifiedAdmin) {
            navigateTo('admin');
          } else if (user) {
            navigateTo('profile');
          } else {
            navigateTo('login');
          }
        }}
      />

      <ProductDetailModal
        product={selectedProduct}
        config={config}
        onClose={() => setSelectedProduct(null)}
        onInquire={(product) => openQuoteFor(product)}
      />

      <ServiceBookingModal
        isOpen={bookingModalOpen}
        initialService={bookingService}
        config={config}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
}
