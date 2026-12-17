import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  fallbackTitle?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-contain',
  aspectClassName = 'aspect-[4/3]',
  fallbackTitle = 'Product Image',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`${aspectClassName} w-full bg-[#F6F8F6] border border-[#DCE3DE] flex flex-col items-center justify-center p-4 text-center`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 text-[#525E57]/70 mb-2" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#113D2B]">{fallbackTitle}</span>
        <span className="text-[11px] text-[#525E57] mt-1">Image preview unavailable</span>
      </div>
    );
  }

  return (
    <div className={`${aspectClassName} w-full overflow-hidden bg-white flex items-center justify-center`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </div>
  );
};
