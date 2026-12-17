import React, { useEffect, useState } from 'react';
import { X, MessageCircle, Phone, FileText, Check, AlertCircle } from 'lucide-react';
import { Product, SiteConfig } from '../types/catalog';
import { buildWhatsAppUrl, formatTelHref } from '../data/siteConfig';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  config: SiteConfig;
  onClose: () => void;
  onInquire: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  config,
  onClose,
  onInquire,
}) => {
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [showSourceSheet, setShowSourceSheet] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setShowSourceSheet(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const allImages = [product.image, ...(product.secondaryImages || [])].filter(Boolean);
  const whatsappHref = buildWhatsAppUrl(
    config.whatsappNumber,
    `Hello Jalapadevi Water Solution Center, I am interested in ${product.name} (Capacity: ${product.capacity}). Please share price, availability, and warranty confirmation.`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-[#E2E8E4]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E2E8E4] px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="text-xs font-medium text-[#525E57] truncate">
            <span>{product.series}</span>
            <span aria-hidden="true"> / </span>
            <span className="text-[#113D2B] font-semibold">{product.name}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#36423B] hover:bg-[#F1F6F3] cursor-pointer shrink-0"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contiguous Two-Column PDP Layout */}
        <div className="p-5 sm:p-8 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Gallery & Source Brochure Verification */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="border border-[#E2E8E4] rounded-md bg-[#F8F9F7] p-3">
              <ProductImage
                src={showSourceSheet ? product.sourceCatalogImage : selectedImage || product.image}
                alt={showSourceSheet ? product.sourceCatalogLabel : product.name}
                aspectClassName="aspect-[4/3]"
                className="w-full h-full object-contain"
                fallbackTitle={product.name}
              />
            </div>

            {allImages.length > 1 && !showSourceSheet && (
              <div className="flex flex-wrap gap-2">
                {allImages.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-12 rounded border overflow-hidden bg-white p-0.5 cursor-pointer ${
                      (selectedImage || product.image) === img
                        ? 'border-[#113D2B] ring-1 ring-[#113D2B]'
                        : 'border-[#E2E8E4] hover:border-[#113D2B]/50'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSourceSheet((prev) => !prev)}
              className="w-full py-2 px-3 text-xs font-medium text-[#113D2B] bg-[#F1F6F3] hover:bg-[#E1ECE5] border border-[#DCE6E0] rounded-md transition-colors cursor-pointer"
            >
              {showSourceSheet ? 'Back to Product Photo' : `Inspect ${product.sourceCatalogLabel}`}
            </button>
          </div>

          {/* Right: Specs, Warranty, Benefits & Lead Actions */}
          <div className="lg:col-span-7 space-y-6 min-w-0 pb-2">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525E57] mb-1">
                <span>
                  {product.brand} <span aria-hidden="true">·</span>{' '}
                  <span className="tabular-nums">{product.capacity}</span>
                </span>
                {product.availabilityStatus && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#F1F6F3] text-[#113D2B] border border-[#DCE3DE] rounded">
                    {product.availabilityStatus}
                  </span>
                )}
              </div>
              <h2 id="product-detail-title" className="text-2xl font-bold text-[#113D2B] mb-2">
                {product.name}
              </h2>
              <p
                className={`text-lg font-bold tabular-nums mb-3 ${
                  product.priceConfirmed ? 'text-[#113D2B]' : 'text-[#D96B1B]'
                }`}
              >
                {product.priceText}
              </p>
              <p className="text-sm text-[#36423B] leading-relaxed">
                {product.description && product.description !== product.shortSummary
                  ? product.description
                  : product.shortSummary}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp Inquiry
              </a>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInquire(product);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                Request Quotation
              </button>

              <a
                href={formatTelHref(config.primaryCallNumber)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#113D2B] bg-white border border-[#113D2B] hover:bg-[#F1F6F3] rounded transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call Branch
              </a>
            </div>

            {/* Capacity & Price Table (when product has tiered capacity pricing) */}
            {product.capacityPrices && product.capacityPrices.length > 0 && (
              <div className="border-t border-[#E2E8E4] pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525E57] mb-3">
                  Capacity &amp; Price List (NPR)
                </h3>
                <div className="border border-[#E2E8E4] rounded overflow-hidden">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-[#F8F9F7] text-xs text-[#525E57]">
                      <tr>
                        <th className="py-2 px-3.5 border-b border-[#E2E8E4] font-semibold">
                          Capacity
                        </th>
                        <th className="py-2 px-3.5 border-b border-[#E2E8E4] font-semibold">
                          Price
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.capacityPrices.map((row, idx) => (
                        <tr
                          key={row.capacity}
                          className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F9F7]'}
                        >
                          <td className="py-2 px-3.5 font-medium text-[#141A16] border-b border-[#E2E8E4] tabular-nums">
                            {row.capacity}
                          </td>
                          <td className="py-2 px-3.5 font-semibold text-[#113D2B] border-b border-[#E2E8E4] tabular-nums">
                            {row.price}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Technical Specifications Table */}
            <div className="border-t border-[#E2E8E4] pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525E57] mb-3">
                Technical Specifications
              </h3>
              <div className="border border-[#E2E8E4] rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <tbody>
                    {product.specifications.map((spec, idx) => (
                      <tr
                        key={spec.label + idx}
                        className={idx % 2 === 0 ? 'bg-[#F8F9F7]' : 'bg-white'}
                      >
                        <th className="py-2.5 px-3.5 font-medium text-[#525E57] w-2/5 align-top border-b border-[#E2E8E4]">
                          {spec.label}
                        </th>
                        <td className="py-2.5 px-3.5 text-[#141A16] tabular-nums border-b border-[#E2E8E4]">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-white">
                      <th className="py-2.5 px-3.5 font-medium text-[#525E57] w-2/5 align-top">
                        Warranty
                      </th>
                      <td className="py-2.5 px-3.5 text-[#141A16]">{product.warranty}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Key Benefits */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525E57] mb-2.5">
                Key Benefits
              </h3>
              <ul className="space-y-2 text-sm text-[#36423B]">
                {product.benefits.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#113D2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Notes & Inquiry Context */}
            {product.needsConfirmation && product.needsConfirmation.length > 0 && (
              <div className="p-4 bg-[#FDF5EE] border border-[#F3D7BE] rounded-md">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C85A10] mb-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Branch Pricing &amp; Site Notes
                </div>
                <ul className="space-y-1 text-xs text-[#6E340B] list-disc pl-4">
                  {product.needsConfirmation.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
