import React from 'react';
import { Calendar, ArrowUpRight } from 'lucide-react';
import { Product, WebsitePost } from '../types/catalog';

interface WebsitePostsSectionProps {
  posts: WebsitePost[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onInquire: () => void;
}

export const WebsitePostsSection: React.FC<WebsitePostsSectionProps> = ({
  posts,
  products,
  onSelectProduct,
  onInquire,
}) => {
  if (!posts || posts.length === 0) return null;

  return (
    <section
      id="announcements"
      className="py-12 lg:py-16 bg-[#F6F8F6] border-b border-[#DCE3DE]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D96B1B] mb-2">
            Updates &amp; Promotions
          </p>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#113D2B]">
            Latest Announcements from Jalapadevi
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => {
            const linkedProduct = post.ctaProductId
              ? products.find((p) => p.id === post.ctaProductId)
              : undefined;

            return (
              <article
                key={post.id}
                className="bg-white border border-[#DCE3DE] rounded-md overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {post.bannerUrl && (
                    <div className="aspect-[16/9] bg-[#F1F6F3] border-b border-[#EAEFEA] overflow-hidden">
                      <img
                        src={post.bannerUrl}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    {post.publishDate && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#525E57] tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#D96B1B]" aria-hidden="true" />
                        <span>{post.publishDate}</span>
                      </div>
                    )}
                    <h3 className="text-lg font-bold text-[#113D2B] leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-sm text-[#36423B] leading-relaxed whitespace-pre-line">
                      {post.description}
                    </p>
                  </div>
                </div>

                {(post.ctaLabel || linkedProduct) && (
                  <div className="px-5 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (linkedProduct) {
                          onSelectProduct(linkedProduct);
                        } else {
                          onInquire();
                        }
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D96B1B] hover:underline cursor-pointer"
                    >
                      <span>{post.ctaLabel || 'Inquire Now'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
