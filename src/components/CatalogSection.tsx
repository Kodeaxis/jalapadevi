import React, { useMemo, useState } from 'react';
import { Search, MessageCircle, ArrowUpRight } from 'lucide-react';
import { Category, Product, ProductSeries, SiteConfig } from '../types/catalog';
import { buildWhatsAppUrl } from '../data/siteConfig';
import { ProductImage } from './ProductImage';

interface CatalogSectionProps {
  products: Product[];
  categories?: Category[];
  config: SiteConfig;
  onSelectProduct: (product: Product) => void;
  onInquireProduct: (product: Product) => void;
}

const DEFAULT_SERIES_TABS: ProductSeries[] = [
  'Solar Water Heaters',
  'Domestic Water Purifiers',
  'Commercial RO Plants',
  'Pressure Vessels & Home',
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  categories,
  config,
  onSelectProduct,
  onInquireProduct,
}) => {
  const [activeSeries, setActiveSeries] = useState<'All' | ProductSeries>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const seriesTabs = useMemo(() => {
    const names = new Set<string>(['All']);
    if (categories && categories.length > 0) {
      categories.forEach((c) => {
        if (c.active !== false && c.name) names.add(c.name);
      });
    } else {
      DEFAULT_SERIES_TABS.forEach((s) => names.add(s));
    }
    products.forEach((p) => {
      if (p.series) names.add(p.series);
    });
    return Array.from(names);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesSeries = activeSeries === 'All' || item.series === activeSeries;
      if (!matchesSeries) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.capacity.toLowerCase().includes(q) ||
        item.series.toLowerCase().includes(q) ||
        item.shortSummary.toLowerCase().includes(q)
      );
    });
  }, [products, activeSeries, searchQuery]);

  return (
    <section id="products" className="py-16 lg:py-24 bg-white border-b border-[#DCE3DE]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
              Product Catalog
            </p>
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.02em] text-[#113D2B] mb-2">
              Solar Water Heaters, Water Purifiers &amp; Filtration Plants
            </h2>
            <p className="text-[15px] text-[#36423B] leading-relaxed">
              Every model, capacity, and NPR price below comes directly from our printed catalogs.
              Items without printed pricing offer instant branch quotations via WhatsApp or the
              inquiry form below.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-72 shrink-0">
            <label htmlFor="catalog-search" className="sr-only">
              Search products by model or capacity
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#525E57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or capacity..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F6F8F6] border border-[#CFD8D2] rounded text-[#141A16] placeholder:text-[#6B7870] focus:outline-none focus:border-[#113D2B] focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Series Segmented Filter Bar */}
        <div
          className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-[#DCE3DE]"
          role="tablist"
          aria-label="Filter products by series"
        >
          {seriesTabs.map((series) => {
            const isActive = activeSeries === series;
            const count =
              series === 'All'
                ? products.length
                : products.filter((p) => p.series === series).length;
            return (
              <button
                key={series}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSeries(series)}
                className={`px-3.5 py-2 text-xs sm:text-[13px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#113D2B] text-white border-[#113D2B]'
                    : 'bg-[#F6F8F6] text-[#36423B] border-[#DCE3DE] hover:border-[#113D2B] hover:text-[#113D2B]'
                }`}
              >
                {series} <span className="opacity-75 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-12 px-6 text-center bg-[#F6F8F6] border border-[#DCE3DE] rounded">
            <p className="text-base font-semibold text-[#113D2B] mb-2">
              No matching catalog products found
            </p>
            <p className="text-sm text-[#525E57] mb-4">
              Try clearing your search or switching to All Products.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveSeries('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#113D2B] rounded hover:bg-[#18513A] cursor-pointer"
            >
              Reset Catalog Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredProducts.map((product) => {
              const whatsappUrl = buildWhatsAppUrl(
                config.whatsappNumber,
                `Hello Jalapadevi Water Solution Center, I would like to inquire about ${product.name} (Capacity: ${product.capacity}).`
              );

              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#DCE3DE] rounded flex flex-col overflow-hidden hover:border-[#113D2B]/60 hover:-translate-y-0.5 transition-all duration-150"
                >
                  {/* Uniform White Studio Image Stage */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full bg-white border-b border-[#EAEFEA] p-5 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#113D2B]"
                    aria-label={`View full specifications for ${product.name}`}
                  >
                    <ProductImage
                      src={product.image}
                      alt={`${product.name} (${product.capacity})`}
                      aspectClassName="aspect-[4/3]"
                      className="w-full h-full object-contain"
                      fallbackTitle={product.name}
                    />
                  </button>

                  {/* Product Card Body (Uniform Field Order) */}
                  <div className="p-5 flex-1 flex flex-col justify-between bg-[#FCFDFC] min-w-0">
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-[#525E57] mb-1.5 break-words">
                        <span>{product.brand}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{product.capacity}</span>
                      </div>

                      <h3 className="text-[17px] font-bold text-[#113D2B] mb-1.5 leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:underline underline-offset-4 cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p
                        className={`text-[15px] font-semibold tabular-nums mb-3 ${
                          product.priceConfirmed ? 'text-[#113D2B]' : 'text-[#C85A10]'
                        }`}
                      >
                        {product.priceText}
                      </p>

                      <p className="text-[14px] text-[#36423B] leading-relaxed mb-5">
                        {product.shortSummary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#EAEFEA] flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-[13px] font-semibold text-[#113D2B] bg-[#F1F6F3] hover:bg-[#E1ECE5] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Specifications
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onInquireProduct(product)}
                        className="px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Inquire
                      </button>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Inquire on WhatsApp about ${product.name}`}
                        title={`WhatsApp Inquiry: ${product.name}`}
                        className="inline-flex items-center justify-center w-9 h-9 text-white bg-[#113D2B] hover:bg-[#18513A] rounded transition-colors shrink-0"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};
