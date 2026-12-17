import React, { useState } from 'react';
import { Eye, Plus, Save, Trash2, X } from 'lucide-react';
import {
  AvailabilityStatus,
  CapacityPrice,
  Category,
  Product,
  ProductSpec,
} from '../../types/catalog';
import { BLUEPRINT_LIMITS, sanitizeId } from '../../utils/validation';
import { CloudImageUploader } from './CloudImageUploader';

interface ProductEditorFormProps {
  initialProduct: Product | null;
  categories: Category[];
  isNew: boolean;
  saving: boolean;
  onSave: (product: Product) => Promise<void>;
  onPreview: (product: Product) => void;
  onCancel: () => void;
}

const EMPTY_PRODUCT: Product = {
  id: '',
  name: '',
  series: 'Solar Water Heaters',
  categoryId: 'solar-water-heaters',
  brand: 'The Rising',
  capacity: '',
  priceText: '',
  priceConfirmed: true,
  image: '',
  secondaryImages: [],
  sourceCatalogImage: '',
  sourceCatalogLabel: 'Admin Catalog Entry',
  shortSummary: '',
  description: '',
  innerTankSpec: '',
  outerTankSpec: '',
  vacuumTubeSpec: '',
  specifications: [],
  benefits: [],
  warranty: '',
  warrantyConfirmed: true,
  needsConfirmation: [],
  capacityPrices: [],
  availabilityStatus: 'In Stock',
  published: true,
  featured: false,
  sortOrder: 50,
};

export const ProductEditorForm: React.FC<ProductEditorFormProps> = ({
  initialProduct,
  categories,
  isNew,
  saving,
  onSave,
  onPreview,
  onCancel,
}) => {
  const [draft, setDraft] = useState<Product>(() => {
    if (!initialProduct) return { ...EMPTY_PRODUCT, id: `prod-${Date.now()}` };
    return {
      ...EMPTY_PRODUCT,
      ...initialProduct,
      description: initialProduct.description || initialProduct.shortSummary || '',
      secondaryImages: initialProduct.secondaryImages || [],
      specifications: initialProduct.specifications || [],
      benefits: initialProduct.benefits || [],
      capacityPrices: initialProduct.capacityPrices || [],
      needsConfirmation: initialProduct.needsConfirmation || [],
      published: initialProduct.published !== false,
      availabilityStatus: initialProduct.availabilityStatus || 'In Stock',
    };
  });

  const [featuresText, setFeaturesText] = useState(() =>
    (initialProduct?.benefits || []).join('\n')
  );
  const [error, setError] = useState('');

  const buildCompleteProduct = (): Product => {
    const cleanFeatures = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.BENEFITS_MAX);

    const matchedCat = categories.find(
      (c) => c.id === draft.categoryId || c.name === draft.series
    );

    const finalId = isNew
      ? sanitizeId(draft.id || draft.name || `prod-${Date.now()}`, 'prod')
      : draft.id;

    // Sync dedicated tank/tube specs into specifications if provided and not duplicated
    const baseSpecs: ProductSpec[] = [...(draft.specifications || [])].filter(
      (s) => s.label.trim() && s.value.trim()
    );
    const ensureSpec = (label: string, val?: string) => {
      if (!val || !val.trim()) return;
      const idx = baseSpecs.findIndex((s) => s.label.toLowerCase() === label.toLowerCase());
      if (idx >= 0) {
        baseSpecs[idx] = { ...baseSpecs[idx], value: val.trim() };
      } else {
        baseSpecs.unshift({ label, value: val.trim() });
      }
    };
    ensureSpec('Vacuum Tube', draft.vacuumTubeSpec);
    ensureSpec('Outer Tank', draft.outerTankSpec);
    ensureSpec('Inner Tank', draft.innerTankSpec);

    return {
      ...draft,
      id: finalId,
      series: matchedCat?.name || draft.series,
      categoryId: matchedCat?.id || draft.categoryId || '',
      shortSummary:
        draft.shortSummary.trim() ||
        (draft.description || '').trim().slice(0, BLUEPRINT_LIMITS.SHORT_SUMMARY_MAX),
      description: draft.description || draft.shortSummary || '',
      benefits: cleanFeatures,
      specifications: baseSpecs.slice(0, BLUEPRINT_LIMITS.SPECS_MAX),
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!draft.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!draft.brand.trim()) {
      setError('Brand / Series is required.');
      return;
    }
    if (!draft.priceText.trim()) {
      setError('Displayed price (or "Request Quotation") is required.');
      return;
    }
    try {
      await onSave(buildCompleteProduct());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  const updateSpecRow = (idx: number, field: 'label' | 'value', val: string) => {
    setDraft((prev) => ({
      ...prev,
      specifications: prev.specifications.map((row, i) =>
        i === idx ? { ...row, [field]: val } : row
      ),
    }));
  };

  const updateCapacityPriceRow = (idx: number, field: 'capacity' | 'price', val: string) => {
    setDraft((prev) => ({
      ...prev,
      capacityPrices: (prev.capacityPrices || []).map((row, i) =>
        i === idx ? { ...row, [field]: val } : row
      ),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE3DE]">
        <div>
          <h2 className="text-lg font-bold text-[#113D2B]">
            {isNew ? 'Add New Product' : `Edit Product: ${draft.name}`}
          </h2>
          <p className="text-xs text-[#525E57]">
            Published products update live on the public Jalapadevi catalog immediately after saving.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onPreview(buildCompleteProduct())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#113D2B] bg-[#F1F6F3] hover:bg-[#E1ECE5] border border-[#DCE3DE] rounded cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Preview Before Publishing
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#525E57] bg-white border border-[#DCE3DE] rounded hover:text-[#141A16] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">
          {error}
        </div>
      )}

      {/* Core Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-[#36423B] mb-1">
            Product Name *
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.PRODUCT_NAME_MAX}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="e.g. Rising Solar Water Heater (SS304 · 250L)"
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">
            Brand / Series *
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.BRAND_MAX}
            value={draft.brand}
            onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
            placeholder="The Rising, IQ 5G, WATER IQ"
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">Category *</label>
          <select
            value={draft.series}
            onChange={(e) => {
              const name = e.target.value;
              const matched = categories.find((c) => c.name === name);
              setDraft({ ...draft, series: name, categoryId: matched?.id || '' });
            }}
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">Capacity</label>
          <input
            type="text"
            maxLength={BLUEPRINT_LIMITS.CAPACITY_MAX}
            value={draft.capacity}
            onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
            placeholder="e.g. 200L / 250L / 300L"
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">
            Displayed Price (NPR) *
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.PRICE_TEXT_MAX}
            value={draft.priceText}
            onChange={(e) =>
              setDraft({
                ...draft,
                priceText: e.target.value,
                priceConfirmed: e.target.value.includes('Rs.'),
              })
            }
            placeholder="e.g. Rs. 53,000 or Request Quotation"
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">
            Availability Status
          </label>
          <select
            value={draft.availabilityStatus || 'In Stock'}
            onChange={(e) =>
              setDraft({ ...draft, availabilityStatus: e.target.value as AvailabilityStatus })
            }
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          >
            {BLUEPRINT_LIMITS.AVAILABILITY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">
            Warranty Information
          </label>
          <input
            type="text"
            maxLength={BLUEPRINT_LIMITS.WARRANTY_MAX}
            value={draft.warranty}
            onChange={(e) => setDraft({ ...draft, warranty: e.target.value })}
            placeholder="e.g. 15 years warranty + 5 years replacement guarantee"
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white focus:outline-none focus:border-[#113D2B]"
          />
        </div>

        <div className="flex items-end gap-4 pb-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#113D2B] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.published !== false}
              onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
              className="w-4 h-4 accent-[#113D2B]"
            />
            Published on Website
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#36423B] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
              className="w-4 h-4 accent-[#D96B1B]"
            />
            Featured
          </label>
        </div>
      </div>

      {/* Tank & Tube Specs */}
      <div className="p-4 bg-[#F8F9F7] border border-[#DCE3DE] rounded-lg space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#113D2B]">
          Tank &amp; Vacuum Tube Specifications (Solar / Storage Systems)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#36423B] mb-1">
              Inner Tank Specifications
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.TANK_SPEC_MAX}
              value={draft.innerTankSpec || ''}
              onChange={(e) => setDraft({ ...draft, innerTankSpec: e.target.value })}
              placeholder="e.g. SS304 stainless steel (0.5 mm)"
              className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#36423B] mb-1">
              Outer Tank Specifications
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.TANK_SPEC_MAX}
              value={draft.outerTankSpec || ''}
              onChange={(e) => setDraft({ ...draft, outerTankSpec: e.target.value })}
              placeholder="e.g. SS304 stainless steel (0.5 mm)"
              className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#36423B] mb-1">
              Vacuum Tube Specifications
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.TANK_SPEC_MAX}
              value={draft.vacuumTubeSpec || ''}
              onChange={(e) => setDraft({ ...draft, vacuumTubeSpec: e.target.value })}
              placeholder="e.g. Copper-coated / Triple-layer copper-coated"
              className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
            />
          </div>
        </div>
      </div>

      {/* Descriptions & Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#36423B] mb-1">
              Card Summary (Short Description)
            </label>
            <textarea
              rows={2}
              maxLength={BLUEPRINT_LIMITS.SHORT_SUMMARY_MAX}
              value={draft.shortSummary}
              onChange={(e) => setDraft({ ...draft, shortSummary: e.target.value })}
              placeholder="Concise 1–2 sentence overview displayed on product cards..."
              className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#36423B] mb-1">
              Full Product Description
            </label>
            <textarea
              rows={4}
              maxLength={BLUEPRINT_LIMITS.DESCRIPTION_MAX}
              value={draft.description || ''}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Detailed product description..."
              className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#36423B] mb-1">
            Key Features &amp; Benefits (one per line)
          </label>
          <textarea
            rows={8}
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder="SS304 stainless steel construction&#10;Copper-coated vacuum tubes&#10;15-year warranty"
            className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded bg-white"
          />
        </div>
      </div>

      {/* Cloud Image Uploader */}
      <div className="p-4 bg-[#F8F9F7] border border-[#DCE3DE] rounded-lg">
        <CloudImageUploader
          folder="products"
          entityId={draft.id || 'product'}
          primaryImage={draft.image}
          secondaryImages={draft.secondaryImages || []}
          multiple
          onChange={(primary, secondary) =>
            setDraft((prev) => ({ ...prev, image: primary, secondaryImages: secondary }))
          }
        />
      </div>

      {/* Capacity Price Rows & Additional Tech Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 bg-white border border-[#DCE3DE] rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#113D2B]">
              Capacity Pricing Variants (Optional)
            </h3>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  capacityPrices: [
                    ...(prev.capacityPrices || []),
                    { capacity: '', price: '' } as CapacityPrice,
                  ].slice(0, BLUEPRINT_LIMITS.CAPACITY_PRICES_MAX),
                }))
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D96B1B] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Variant
            </button>
          </div>
          {(draft.capacityPrices || []).map((row, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="e.g. 250 Litres"
                value={row.capacity}
                onChange={(e) => updateCapacityPriceRow(idx, 'capacity', e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs border border-[#D4DDD7] rounded"
              />
              <input
                type="text"
                placeholder="e.g. Rs. 53,000"
                value={row.price}
                onChange={(e) => updateCapacityPriceRow(idx, 'price', e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs border border-[#D4DDD7] rounded"
              />
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    capacityPrices: (prev.capacityPrices || []).filter((_, i) => i !== idx),
                  }))
                }
                className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                aria-label="Remove capacity price"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 bg-white border border-[#DCE3DE] rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#113D2B]">
              Additional Technical Specifications
            </h3>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  specifications: [
                    ...prev.specifications,
                    { label: '', value: '' },
                  ].slice(0, BLUEPRINT_LIMITS.SPECS_MAX),
                }))
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D96B1B] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Spec Row
            </button>
          </div>
          {draft.specifications.map((row, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Label (e.g. Power Rating)"
                value={row.label}
                onChange={(e) => updateSpecRow(idx, 'label', e.target.value)}
                className="w-2/5 px-2.5 py-1.5 text-xs border border-[#D4DDD7] rounded"
              />
              <input
                type="text"
                placeholder="Value"
                value={row.value}
                onChange={(e) => updateSpecRow(idx, 'value', e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs border border-[#D4DDD7] rounded"
              />
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    specifications: prev.specifications.filter((_, i) => i !== idx),
                  }))
                }
                className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                aria-label="Remove spec row"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
