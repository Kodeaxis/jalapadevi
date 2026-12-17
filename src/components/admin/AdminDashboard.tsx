import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Tags,
  Image as ImageIcon,
  Megaphone,
  MessageSquare,
  MapPin,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Trash2,
  Eye,
  RefreshCw,
  Database,
  Download,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  Category,
  CustomerInquiry,
  InquiryStatus,
  Product,
  SiteConfig,
  WebsitePost,
} from '../../types/catalog';
import {
  INITIAL_CATEGORIES,
  deleteCategoryFromCloud,
  deleteInquiryFromCloud,
  deletePostFromCloud,
  deleteProductFromCloud,
  fetchAllAdminCategories,
  fetchAllAdminInquiries,
  fetchAllAdminPosts,
  fetchAllAdminProducts,
  saveCategoryToCloud,
  savePostToCloud,
  saveProductToCloud,
  saveSiteConfigToCloud,
  seedVerifiedCatalogToFirestore,
  updateInquiryStatusInCloud,
} from '../../services/firestoreService';
import { BLUEPRINT_LIMITS, sanitizeId } from '../../utils/validation';
import { buildWhatsAppUrl } from '../../data/siteConfig';
import { ProductEditorForm } from './ProductEditorForm';
import { CloudImageUploader } from './CloudImageUploader';
import { ProductDetailModal } from '../ProductDetailModal';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'add-product'
  | 'categories'
  | 'product-images'
  | 'posts'
  | 'inquiries'
  | 'contact-info'
  | 'settings';

interface AdminDashboardProps {
  siteConfig: SiteConfig;
  onSiteConfigSaved: (next: SiteConfig) => void;
  onBackToSite: () => void;
  onOpenLogin: () => void;
}

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'add-product', label: 'Add New Product', icon: PlusCircle },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'product-images', label: 'Product Images', icon: ImageIcon },
  { id: 'posts', label: 'Website Posts', icon: Megaphone },
  { id: 'inquiries', label: 'Customer Inquiries', icon: MessageSquare },
  { id: 'contact-info', label: 'Contact Information', icon: MapPin },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  siteConfig,
  onSiteConfigSaved,
  onBackToSite,
  onOpenLogin,
}) => {
  const { user, isVerifiedAdmin, authReady, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [posts, setPosts] = useState<WebsitePost[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [configDraft, setConfigDraft] = useState<SiteConfig>(siteConfig);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Product management states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Media manager selection
  const [mediaProductId, setMediaProductId] = useState('');

  // Category editor states
  const [catForm, setCatForm] = useState<Category>({
    id: '',
    name: '',
    slug: '',
    description: '',
    active: true,
    sortOrder: 10,
  });
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Website post editor states
  const [postForm, setPostForm] = useState<WebsitePost>({
    id: '',
    title: '',
    description: '',
    bannerUrl: '',
    publishDate: new Date().toISOString().slice(0, 10),
    published: true,
    ctaLabel: 'Inquire Now',
    ctaProductId: '',
  });
  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  // Inquiries filter
  const [inquiryFilter, setInquiryFilter] = useState<'All' | InquiryStatus>('All');

  useEffect(() => {
    setConfigDraft(siteConfig);
  }, [siteConfig]);

  const loadAllAdminData = useCallback(async () => {
    if (!isVerifiedAdmin) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [prods, cats, postList, inqList] = await Promise.all([
        fetchAllAdminProducts(),
        fetchAllAdminCategories(),
        fetchAllAdminPosts(),
        fetchAllAdminInquiries(),
      ]);
      setProducts(prods);
      setCategories(cats.length > 0 ? cats : INITIAL_CATEGORIES);
      setPosts(postList);
      setInquiries(inqList);
      if (prods.length > 0 && !mediaProductId) {
        setMediaProductId(prods[0].id);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to fetch admin dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, [isVerifiedAdmin, mediaProductId]);

  useEffect(() => {
    if (authReady && isVerifiedAdmin) {
      void loadAllAdminData();
    }
  }, [authReady, isVerifiedAdmin, loadAllAdminData]);

  // Strict authorization gate before rendering any admin UI
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-6 text-sm text-[#36423B]">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || !isVerifiedAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#DCE3DE] rounded-lg p-6 sm:p-8 space-y-4 text-center">
          <ShieldAlert className="w-10 h-10 text-[#991B1B] mx-auto" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#113D2B]">Administrator Authorization Required</h1>
          <p className="text-xs text-[#36423B] leading-relaxed">
            Access to the Jalapadevi Admin Dashboard is restricted to verified authorized
            administrators only.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-4 py-2 text-xs font-semibold text-[#36423B] border border-[#DCE3DE] rounded hover:bg-[#F8F9F7] cursor-pointer"
            >
              Back to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSeedCatalog = async () => {
    setSaving(true);
    setErrorMsg('');
    setBannerMsg('');
    try {
      const res = await seedVerifiedCatalogToFirestore(configDraft);
      setBannerMsg(
        `Synced ${res.productsSeeded} verified products, ${res.categoriesSeeded} categories, and site settings to Firestore.`
      );
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to sync catalog.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProduct = async (product: Product) => {
    setSaving(true);
    setErrorMsg('');
    setBannerMsg('');
    try {
      const isNew = !products.some((p) => p.id === product.id);
      await saveProductToCloud(product, isNew);
      setBannerMsg(`Saved "${product.name}" to Cloud Firestore.`);
      setEditingProduct(null);
      setActiveTab('products');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleProductPublish = async (product: Product) => {
    setSaving(true);
    try {
      await saveProductToCloud(
        { ...product, published: product.published === false },
        false
      );
      setBannerMsg(
        `${product.name} is now ${product.published === false ? 'Published' : 'Unpublished'}.`
      );
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update publish status.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setSaving(true);
    try {
      await deleteProductFromCloud(id);
      setConfirmDeleteId(null);
      setBannerMsg('Product deleted permanently.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete product.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const isNew = !editingCatId;
      const payload: Category = {
        ...catForm,
        id: isNew ? sanitizeId(catForm.name, 'cat') : editingCatId,
        slug: sanitizeId(catForm.slug || catForm.name, 'cat'),
      };
      await saveCategoryToCloud(payload, isNew);
      setBannerMsg(`Category "${payload.name}" saved.`);
      setCatForm({ id: '', name: '', slug: '', description: '', active: true, sortOrder: 10 });
      setEditingCatId(null);
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title.trim() || !postForm.description.trim()) {
      setErrorMsg('Post title and description are required.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      const isNew = !editingPostId;
      const payload: WebsitePost = {
        ...postForm,
        id: isNew ? sanitizeId(`post-${postForm.title}-${Date.now()}`, 'post') : editingPostId,
      };
      await savePostToCloud(payload, isNew);
      setBannerMsg(`Website post "${payload.title}" saved.`);
      setPostForm({
        id: '',
        title: '',
        description: '',
        bannerUrl: '',
        publishDate: new Date().toISOString().slice(0, 10),
        published: true,
        ctaLabel: 'Inquire Now',
        ctaProductId: '',
      });
      setEditingPostId(null);
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save post.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateInquiry = async (
    inq: CustomerInquiry,
    status: InquiryStatus,
    adminNotes = inq.adminNotes || ''
  ) => {
    setSaving(true);
    try {
      await updateInquiryStatusInCloud(inq.id, status, adminNotes);
      setInquiries((prev) =>
        prev.map((item) => (item.id === inq.id ? { ...item, status, adminNotes } : item))
      );
      setBannerMsg(`Inquiry for ${inq.customerName} updated to "${status}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update inquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      const saved = await saveSiteConfigToCloud(configDraft);
      onSiteConfigSaved(saved);
      setBannerMsg('Site configuration & contact information published live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ siteConfig: configDraft, products, categories, posts }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jalapadevi-cloud-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.series.toLowerCase().includes(q)
    );
  });

  const filteredInquiries = inquiries.filter((inq) =>
    inquiryFilter === 'All' ? true : inq.status === inquiryFilter
  );

  const selectedMediaProduct =
    products.find((p) => p.id === mediaProductId) || products[0] || null;

  const publishedCount = products.filter((p) => p.published !== false).length;
  const openInquiriesCount = inquiries.filter(
    (i) => i.status === 'New' || i.status === 'Follow-up'
  ).length;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="px-5 py-5 border-b border-white/15">
          <div className="inline-block bg-white rounded px-2.5 py-1.5 mb-2.5">
            <img
              src="/assets/aistudio/image_825bf85c.png"
              alt={siteConfig.businessName}
              className="h-10 w-auto object-contain"
            />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F4A261]">
            Admin Console
          </p>
          <p className="text-sm font-bold text-white mt-0.5 truncate">
            {siteConfig.businessName}
          </p>
          <p className="text-[11px] text-white/70 truncate mt-0.5">{user.email}</p>
        </div>

        <nav className="p-3 space-y-1" aria-label="Admin Dashboard Navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'add-product') {
                    setEditingProduct(null);
                  }
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D96B1B] text-white'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'inquiries' && openInquiriesCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-white text-[#113D2B] rounded-full tabular-nums">
                    {openInquiriesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-white/15 space-y-1">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-white/85 hover:bg-white/10 hover:text-white rounded cursor-pointer"
        >
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>View Public Website</span>
        </button>

        <button
          type="button"
          onClick={async () => {
            await logout();
            onBackToSite();
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-[#FECACA] hover:bg-white/10 rounded cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#113D2B] text-white sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-[#113D2B] text-white h-full overflow-y-auto">
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-white hover:bg-white/10 rounded"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#DCE3DE] px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 text-[#113D2B] hover:bg-[#F1F6F3] rounded"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-[#113D2B]">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'Admin Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] hover:bg-[#E1ECE5] rounded cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded cursor-pointer"
            >
              Public Site
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {bannerMsg && (
            <div className="p-3.5 bg-[#F1F6F3] border border-[#C8DCD0] rounded flex items-center justify-between gap-3 text-xs text-[#113D2B]">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {bannerMsg}
              </span>
              <button type="button" onClick={() => setBannerMsg('')} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded flex items-center justify-between gap-3 text-xs text-[#991B1B]">
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                {errorMsg}
              </span>
              <button type="button" onClick={() => setErrorMsg('')} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {products.length === 0 && (
                <div className="p-6 bg-[#FDF5EE] border border-[#F3D7BE] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-[#113D2B]">
                      Initialize Cloud Catalog in Firestore
                    </h2>
                    <p className="text-xs text-[#6E340B] mt-1 leading-relaxed">
                      Your Firestore database has no cloud products yet (the public website is
                      currently displaying the verified static catalog). Click below to sync all 20
                      verified catalog products, 4 categories, and branch settings into Firestore so
                      you can edit, publish, and manage images live.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSeedCatalog()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <Database className="w-4 h-4" aria-hidden="true" />
                    {saving ? 'Syncing Catalog...' : 'Sync Verified Catalog to Cloud'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-white border border-[#DCE3DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#525E57]">Published Products</p>
                  <p className="text-2xl font-bold text-[#113D2B] tabular-nums mt-1">
                    {publishedCount}{' '}
                    <span className="text-xs font-normal text-[#525E57]">
                      / {products.length} total
                    </span>
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#DCE3DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#525E57]">Categories</p>
                  <p className="text-2xl font-bold text-[#113D2B] tabular-nums mt-1">
                    {categories.length}
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#DCE3DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#525E57]">Website Posts</p>
                  <p className="text-2xl font-bold text-[#113D2B] tabular-nums mt-1">
                    {posts.filter((p) => p.published).length}{' '}
                    <span className="text-xs font-normal text-[#525E57]">published</span>
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#DCE3DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#525E57]">Open Customer Inquiries</p>
                  <p className="text-2xl font-bold text-[#D96B1B] tabular-nums mt-1">
                    {openInquiriesCount}{' '}
                    <span className="text-xs font-normal text-[#525E57]">
                      / {inquiries.length} total
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#113D2B]">Recent Customer Inquiries</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="text-xs font-semibold text-[#D96B1B] hover:underline cursor-pointer"
                  >
                    Manage All Inquiries
                  </button>
                </div>
                {inquiries.length === 0 ? (
                  <p className="text-xs text-[#525E57]">
                    No customer inquiries recorded yet. Submissions from the Contact Form and
                    Quotation Modal appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAEFEA]">
                    {inquiries.slice(0, 5).map((inq) => (
                      <div key={inq.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-[#113D2B]">
                            {inq.customerName} · <span className="tabular-nums">{inq.phone}</span>
                          </p>
                          <p className="text-[#525E57]">
                            {inq.productName} {inq.capacity ? `(${inq.capacity})` : ''}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 font-semibold bg-[#F1F6F3] text-[#113D2B] border border-[#DCE3DE] rounded">
                          {inq.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. PRODUCTS LIST */}
          {activeTab === 'products' && (
            <div className="bg-white border border-[#DCE3DE] rounded-lg p-5 sm:p-6 space-y-5">
              {editingProduct ? (
                <ProductEditorForm
                  initialProduct={editingProduct}
                  categories={categories}
                  isNew={false}
                  saving={saving}
                  onSave={handleSaveProduct}
                  onPreview={(p) => setPreviewProduct(p)}
                  onCancel={() => setEditingProduct(null)}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search products by name, brand, or category..."
                      className="w-full sm:w-80 px-3.5 py-2 text-sm border border-[#D4DDD7] rounded"
                    />
                    <div className="flex items-center gap-2">
                      {products.length === 0 && (
                        <button
                          type="button"
                          onClick={() => void handleSeedCatalog()}
                          className="px-3.5 py-2 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] border border-[#DCE3DE] rounded cursor-pointer"
                        >
                          Sync Verified Catalog
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(null);
                          setActiveTab('add-product');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" aria-hidden="true" />
                        Add New Product
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-[#EAEFEA] rounded">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#F6F8F6] text-[#525E57] uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4 border-b border-[#DCE3DE]">Product</th>
                          <th className="py-3 px-4 border-b border-[#DCE3DE]">Category</th>
                          <th className="py-3 px-4 border-b border-[#DCE3DE]">Price</th>
                          <th className="py-3 px-4 border-b border-[#DCE3DE]">Status</th>
                          <th className="py-3 px-4 border-b border-[#DCE3DE] text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAEFEA]">
                        {filteredProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-[#FCFDFC]">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#F8F9F7] border border-[#EAEFEA] rounded overflow-hidden shrink-0 flex items-center justify-center">
                                  {p.image ? (
                                    <img
                                      src={p.image}
                                      alt={p.name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-contain"
                                    />
                                  ) : (
                                    <ImageIcon className="w-4 h-4 text-[#9AA69F]" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-bold text-[#113D2B]">{p.name}</p>
                                  <p className="text-[11px] text-[#525E57]">
                                    {p.brand} · {p.capacity}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#36423B]">{p.series}</td>
                            <td className="py-3 px-4 font-semibold text-[#113D2B] tabular-nums">
                              {p.priceText}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => void handleToggleProductPublish(p)}
                                className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                  p.published !== false
                                    ? 'bg-[#E1ECE5] text-[#113D2B]'
                                    : 'bg-[#FEF2F2] text-[#991B1B]'
                                }`}
                              >
                                {p.published !== false ? 'Published' : 'Unpublished'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                              <button
                                type="button"
                                onClick={() => setPreviewProduct(p)}
                                title="Preview"
                                className="p-1.5 text-[#36423B] hover:text-[#113D2B] hover:bg-[#F1F6F3] rounded cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProduct(p)}
                                title="Edit"
                                className="p-1.5 text-[#113D2B] hover:bg-[#F1F6F3] rounded cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {confirmDeleteId === p.id ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(p.id)}
                                  className="px-2 py-1 text-[11px] font-semibold text-white bg-[#991B1B] rounded cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  title="Delete"
                                  className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. ADD NEW PRODUCT */}
          {activeTab === 'add-product' && (
            <div className="bg-white border border-[#DCE3DE] rounded-lg p-5 sm:p-6">
              <ProductEditorForm
                initialProduct={null}
                categories={categories}
                isNew
                saving={saving}
                onSave={handleSaveProduct}
                onPreview={(p) => setPreviewProduct(p)}
                onCancel={() => setActiveTab('products')}
              />
            </div>
          )}

          {/* 4. CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveCategory}
                className="lg:col-span-5 bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-4 h-fit"
              >
                <h2 className="text-base font-bold text-[#113D2B]">
                  {editingCatId ? 'Edit Category' : 'Add Product Category'}
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.CATEGORY_NAME_MAX}
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    placeholder="e.g. Solar Water Heaters"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={BLUEPRINT_LIMITS.CATEGORY_DESC_MAX}
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#113D2B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={catForm.active}
                      onChange={(e) => setCatForm({ ...catForm, active: e.target.checked })}
                      className="w-4 h-4 accent-[#113D2B]"
                    />
                    Active on Public Filter Bar
                  </label>
                  <input
                    type="number"
                    value={catForm.sortOrder}
                    onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })}
                    className="w-20 px-2 py-1 text-xs border border-[#D4DDD7] rounded"
                    aria-label="Sort order"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2 px-4 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded cursor-pointer"
                  >
                    {editingCatId ? 'Update Category' : 'Add Category'}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatForm({
                          id: '',
                          name: '',
                          slug: '',
                          description: '',
                          active: true,
                          sortOrder: 10,
                        });
                      }}
                      className="px-3 py-2 text-xs border border-[#DCE3DE] rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-4">
                <h2 className="text-base font-bold text-[#113D2B]">Existing Categories</h2>
                <div className="divide-y divide-[#EAEFEA] border border-[#EAEFEA] rounded">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-4 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#113D2B]">
                          {cat.name}{' '}
                          <span className="text-[11px] font-normal text-[#525E57]">
                            ({cat.active ? 'Active' : 'Hidden'})
                          </span>
                        </p>
                        <p className="text-xs text-[#525E57] mt-0.5">{cat.description}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatForm(cat);
                          }}
                          className="p-1.5 text-[#113D2B] hover:bg-[#F1F6F3] rounded cursor-pointer"
                          aria-label="Edit category"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCategoryFromCloud(cat.id);
                            setBannerMsg(`Category "${cat.name}" deleted.`);
                            await loadAllAdminData();
                          }}
                          className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                          aria-label="Delete category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. PRODUCT IMAGES */}
          {activeTab === 'product-images' && (
            <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#113D2B]">
                  Cloud Product Photo Manager
                </h2>
                <p className="text-xs text-[#525E57] mt-1">
                  Upload, replace, optimize, set primary photos, or remove images in Firebase
                  Storage.
                </p>
              </div>

              {products.length === 0 ? (
                <p className="text-xs text-[#525E57]">
                  Sync the verified catalog in Overview first to attach cloud photos to existing
                  products.
                </p>
              ) : (
                <>
                  <div className="max-w-md">
                    <label className="block text-xs font-semibold text-[#36423B] mb-1">
                      Select Product
                    </label>
                    <select
                      value={selectedMediaProduct?.id || ''}
                      onChange={(e) => setMediaProductId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedMediaProduct && (
                    <CloudImageUploader
                      folder="products"
                      entityId={selectedMediaProduct.id}
                      primaryImage={selectedMediaProduct.image}
                      secondaryImages={selectedMediaProduct.secondaryImages || []}
                      multiple
                      onChange={async (primary, secondary) => {
                        const updated: Product = {
                          ...selectedMediaProduct,
                          image: primary,
                          secondaryImages: secondary,
                        };
                        await saveProductToCloud(updated, false);
                        setProducts((prev) =>
                          prev.map((item) => (item.id === updated.id ? updated : item))
                        );
                        setBannerMsg(`Updated cloud images for "${updated.name}".`);
                      }}
                    />
                  )}
                </>
              )}
            </div>
          )}

          {/* 6. WEBSITE POSTS */}
          {activeTab === 'posts' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSavePost}
                className="lg:col-span-6 bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-4 h-fit"
              >
                <h2 className="text-base font-bold text-[#113D2B]">
                  {editingPostId ? 'Edit Website Post' : 'Create Promotional Website Post'}
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Post Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.POST_TITLE_MAX}
                    value={postForm.title}
                    onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                    placeholder="e.g. Winter Solar Water Heater Installation Offer"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#36423B] mb-1">
                      Publication Date
                    </label>
                    <input
                      type="date"
                      value={postForm.publishDate}
                      onChange={(e) => setPostForm({ ...postForm, publishDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#36423B] mb-1">
                      Button Label
                    </label>
                    <input
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.POST_CTA_MAX}
                      value={postForm.ctaLabel}
                      onChange={(e) => setPostForm({ ...postForm, ctaLabel: e.target.value })}
                      placeholder="Inquire Now"
                      className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Link to Product (Optional)
                  </label>
                  <select
                    value={postForm.ctaProductId}
                    onChange={(e) => setPostForm({ ...postForm, ctaProductId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
                  >
                    <option value="">General Quotation Form</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Post Description *
                  </label>
                  <textarea
                    rows={4}
                    required
                    maxLength={BLUEPRINT_LIMITS.POST_DESC_MAX}
                    value={postForm.description}
                    onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                    placeholder="Share announcement details, showroom offers, or seasonal updates..."
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>

                <CloudImageUploader
                  folder="posts"
                  entityId={postForm.id || 'banner'}
                  primaryImage={postForm.bannerUrl}
                  multiple={false}
                  label="Post Banner Image (Optional)"
                  onChange={(primary) => setPostForm((prev) => ({ ...prev, bannerUrl: primary }))}
                />

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#113D2B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postForm.published}
                    onChange={(e) => setPostForm({ ...postForm, published: e.target.checked })}
                    className="w-4 h-4 accent-[#113D2B]"
                  />
                  Publish post immediately on public website
                </label>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded cursor-pointer"
                  >
                    {editingPostId ? 'Update Post' : 'Publish / Save Post'}
                  </button>
                  {editingPostId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPostId(null);
                        setPostForm({
                          id: '',
                          title: '',
                          description: '',
                          bannerUrl: '',
                          publishDate: new Date().toISOString().slice(0, 10),
                          published: true,
                          ctaLabel: 'Inquire Now',
                          ctaProductId: '',
                        });
                      }}
                      className="px-3 py-2 text-xs border border-[#DCE3DE] rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-6 bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-4">
                <h2 className="text-base font-bold text-[#113D2B]">Manage Posts</h2>
                {posts.length === 0 ? (
                  <p className="text-xs text-[#525E57]">
                    No promotional posts created yet. Create your first post to display it on the
                    public website.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {posts.map((post) => (
                      <div
                        key={post.id}
                        className="p-4 border border-[#DCE3DE] rounded space-y-2 bg-[#FCFDFC]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-[#113D2B]">{post.title}</p>
                            <p className="text-[11px] text-[#525E57]">
                              {post.publishDate} ·{' '}
                              <span
                                className={
                                  post.published ? 'text-[#113D2B] font-semibold' : 'text-[#991B1B]'
                                }
                              >
                                {post.published ? 'Published' : 'Unpublished Draft'}
                              </span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                await savePostToCloud(
                                  { ...post, published: !post.published },
                                  false
                                );
                                await loadAllAdminData();
                              }}
                              className="px-2 py-1 text-[11px] font-semibold bg-[#F1F6F3] text-[#113D2B] rounded cursor-pointer"
                            >
                              {post.published ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPostId(post.id);
                                setPostForm(post);
                              }}
                              className="p-1.5 text-[#113D2B] hover:bg-[#F1F6F3] rounded cursor-pointer"
                              aria-label="Edit post"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deletePostFromCloud(post.id);
                                setBannerMsg('Post deleted.');
                                await loadAllAdminData();
                              }}
                              className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                              aria-label="Delete post"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#36423B] line-clamp-2">{post.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7. CUSTOMER INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#113D2B]">Customer Inquiries</h2>
                  <p className="text-xs text-[#525E57]">
                    Review inquiries from Contact Form and Quote Modal and update follow-up status.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...BLUEPRINT_LIMITS.INQUIRY_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryFilter(st)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                        inquiryFilter === st
                          ? 'bg-[#113D2B] text-white border-[#113D2B]'
                          : 'bg-[#F6F8F6] text-[#36423B] border-[#DCE3DE]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <p className="text-xs text-[#525E57] py-8 text-center">
                  No inquiries match the selected status filter.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredInquiries.map((inq) => {
                    const createdSec = (inq.createdAt as { seconds?: number })?.seconds;
                    const dateStr = createdSec
                      ? new Date(createdSec * 1000).toLocaleString()
                      : 'Recent';
                    return (
                      <div
                        key={inq.id}
                        className="p-4 border border-[#DCE3DE] rounded-md bg-[#FCFDFC] space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#113D2B]">
                                {inq.customerName}
                              </span>
                              <span className="text-xs font-mono text-[#36423B] tabular-nums">
                                {inq.phone}
                              </span>
                              {inq.email && (
                                <span className="text-xs text-[#525E57]">· {inq.email}</span>
                              )}
                            </div>
                            <p className="text-xs text-[#141A16]">
                              <strong>Product:</strong> {inq.productName}{' '}
                              {inq.capacity ? `(${inq.capacity})` : ''}
                            </p>
                            <p className="text-[11px] text-[#525E57]">
                              {inq.branch ? `Branch: ${inq.branch} · ` : ''}
                              {inq.location ? `Area: ${inq.location} · ` : ''}
                              Submitted: {dateStr}
                            </p>
                            {inq.message && (
                              <p className="text-xs text-[#36423B] bg-white p-2.5 border border-[#EAEFEA] rounded mt-1">
                                {inq.message}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                void handleUpdateInquiry(inq, e.target.value as InquiryStatus)
                              }
                              className="px-2.5 py-1.5 text-xs font-semibold border border-[#D4DDD7] rounded bg-white text-[#113D2B]"
                            >
                              {BLUEPRINT_LIMITS.INQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <a
                              href={`tel:${inq.phone}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] rounded hover:bg-[#E1ECE5]"
                            >
                              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                              Call
                            </a>

                            <a
                              href={buildWhatsAppUrl(
                                inq.phone.startsWith('977')
                                  ? inq.phone
                                  : `977${inq.phone.replace(/\D/g, '').replace(/^0/, '')}`,
                                `Namaste ${inq.customerName}, thank you for contacting Jalapadevi Water Solution Center regarding ${inq.productName}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#113D2B] rounded hover:bg-[#18513A]"
                            >
                              WhatsApp
                            </a>

                            <button
                              type="button"
                              onClick={async () => {
                                await deleteInquiryFromCloud(inq.id);
                                setInquiries((prev) => prev.filter((item) => item.id !== inq.id));
                                setBannerMsg('Inquiry deleted.');
                              }}
                              className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                              aria-label="Delete inquiry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 8. CONTACT INFORMATION */}
          {activeTab === 'contact-info' && (
            <form
              onSubmit={handleSaveConfig}
              className="bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEFEA] pb-4">
                <div>
                  <h2 className="text-base font-bold text-[#113D2B]">
                    Contact Information &amp; Showroom Branches
                  </h2>
                  <p className="text-xs text-[#525E57]">
                    Updates apply directly to the Contact section, Hero bar, WhatsApp buttons, and
                    Footer.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Contact Info'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    WhatsApp Number (digits with country code)
                  </label>
                  <input
                    type="text"
                    value={configDraft.whatsappNumber}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        whatsappNumber: e.target.value,
                        whatsappNeedsConfirmation: false,
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-[#D4DDD7] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Primary Call Number
                  </label>
                  <input
                    type="text"
                    value={configDraft.primaryCallNumber}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, primaryCallNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-[#D4DDD7] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={configDraft.email}
                    onChange={(e) => setConfigDraft({ ...configDraft, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Business Hours
                  </label>
                  <input
                    type="text"
                    value={configDraft.businessHours}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        businessHours: e.target.value,
                        businessHoursNeedsConfirmation: false,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Google Maps Embed URL
                  </label>
                  <input
                    type="url"
                    value={configDraft.googleMapsEmbedUrl}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, googleMapsEmbedUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-[#D4DDD7] rounded"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#113D2B]">
                  Showroom Branches
                </h3>
                {configDraft.branches.map((branch, idx) => (
                  <div
                    key={branch.id}
                    className="p-4 bg-[#F8F9F7] border border-[#DCE3DE] rounded grid grid-cols-1 md:grid-cols-2 gap-3"
                  >
                    <div>
                      <label className="block text-[11px] font-semibold text-[#36423B] mb-1">
                        Branch Name
                      </label>
                      <input
                        type="text"
                        value={branch.name}
                        onChange={(e) => {
                          const next = [...configDraft.branches];
                          next[idx] = { ...branch, name: e.target.value };
                          setConfigDraft({ ...configDraft, branches: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm border border-[#D4DDD7] rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#36423B] mb-1">
                        Address
                      </label>
                      <input
                        type="text"
                        value={branch.address}
                        onChange={(e) => {
                          const next = [...configDraft.branches];
                          next[idx] = { ...branch, address: e.target.value };
                          setConfigDraft({ ...configDraft, branches: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm border border-[#D4DDD7] rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#36423B] mb-1">
                        Landline Phones (comma separated)
                      </label>
                      <input
                        type="text"
                        value={branch.phones.join(', ')}
                        onChange={(e) => {
                          const next = [...configDraft.branches];
                          next[idx] = {
                            ...branch,
                            phones: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setConfigDraft({ ...configDraft, branches: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm border border-[#D4DDD7] rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#36423B] mb-1">
                        Mobile Numbers (comma separated)
                      </label>
                      <input
                        type="text"
                        value={(branch.mobiles || []).join(', ')}
                        onChange={(e) => {
                          const next = [...configDraft.branches];
                          next[idx] = {
                            ...branch,
                            mobiles: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setConfigDraft({ ...configDraft, branches: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm border border-[#D4DDD7] rounded bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </form>
          )}

          {/* 9. WEBSITE SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveConfig}
              className="bg-white border border-[#DCE3DE] rounded-lg p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEFEA] pb-4">
                <div>
                  <h2 className="text-base font-bold text-[#113D2B]">
                    Website Settings &amp; Homepage Copy
                  </h2>
                  <p className="text-xs text-[#525E57]">
                    Configure business branding, Hero copy, About Us copy, and database backups.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] border border-[#DCE3DE] rounded cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Export Backup JSON
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={configDraft.businessName}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, businessName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#36423B] mb-1">
                    Nepali Business Name
                  </label>
                  <input
                    type="text"
                    value={configDraft.nepaliName}
                    onChange={(e) => setConfigDraft({ ...configDraft, nepaliName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={configDraft.heroHeadline}
                  onChange={(e) => setConfigDraft({ ...configDraft, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  Hero Subheadline
                </label>
                <textarea
                  rows={2}
                  value={configDraft.heroSubheadline}
                  onChange={(e) =>
                    setConfigDraft({ ...configDraft, heroSubheadline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  About Us — Mission
                </label>
                <textarea
                  rows={3}
                  value={configDraft.aboutMission}
                  onChange={(e) => setConfigDraft({ ...configDraft, aboutMission: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  About Us — Commitment
                </label>
                <textarea
                  rows={3}
                  value={configDraft.aboutCommitment}
                  onChange={(e) =>
                    setConfigDraft({ ...configDraft, aboutCommitment: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded"
                />
              </div>

              <div className="pt-4 border-t border-[#EAEFEA] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#525E57]">
                  Need to restore the original verified catalog products into Firestore?
                </p>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSeedCatalog()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] border border-[#DCE3DE] rounded hover:bg-[#E1ECE5] cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" aria-hidden="true" />
                  Sync Original Verified Catalog to Cloud
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Product Live Preview Modal */}
      <ProductDetailModal
        product={previewProduct}
        config={configDraft}
        onClose={() => setPreviewProduct(null)}
        onInquire={() => setPreviewProduct(null)}
      />
    </div>
  );
};
