import { BRAND_NAME, BRAND_WORDMARK_URL } from '../constants/brand';

interface BrandWordmarkProps {
  className?: string;
}

export function BrandWordmark({ className = '' }: BrandWordmarkProps) {
  return (
    <img
      src={BRAND_WORDMARK_URL}
      alt={BRAND_NAME}
      width={960}
      height={344}
      decoding="async"
      draggable={false}
      className={`block w-auto max-w-full object-contain object-left select-none shrink min-w-0 ${className}`}
    />
  );
}
