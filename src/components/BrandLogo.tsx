import React from 'react';
import { BRAND_LOGO_BASE64 } from '../data/brandLogoData';
import { resolveCarRentalBrandSlug } from '../tenantBootstrap';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'gold-luxury' | 'gold-dark' | 'print-clean' | 'compact';
  showPhones?: boolean;
}

/**
 * Dynamic White-Label Brand Logo (falls back to Master Key KRM on default root)
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'gold-luxury',
  showPhones = true,
}) => {
  const customSlug = resolveCarRentalBrandSlug();
  const tenantBrand = typeof window !== 'undefined' ? (window as any).__TENANT_BRAND__ : null;
  const isCustomTenant = Boolean(customSlug && tenantBrand?.name);

  const sizeMap = {
    sm: { imgWidth: 'w-10 h-10', text: 'text-[9px]', sub: 'text-[7px]', phone: 'text-[6px]', badge: 'text-sm' },
    md: { imgWidth: 'w-20 h-20', text: 'text-xs font-black tracking-widest', sub: 'text-[9px]', phone: 'text-[8px]', badge: 'text-2xl' },
    lg: { imgWidth: 'w-28 h-28', text: 'text-base font-black tracking-[0.2em]', sub: 'text-xs', phone: 'text-[10px]', badge: 'text-3xl' },
    xl: { imgWidth: 'w-44 h-44', text: 'text-xl font-black tracking-[0.25em]', sub: 'text-sm', phone: 'text-xs', badge: 'text-5xl' },
  }[size];

  const isPrint = variant === 'print-clean';
  const brandTitle = isCustomTenant ? String(tenantBrand.name) : 'Careem Car Rental Official Logo';
  const initials = isCustomTenant ? brandTitle.trim().slice(0, 2) : '';
  const phoneDisplay = isCustomTenant ? String(tenantBrand.phone || '').trim() : '01146442004 • 01022221258';

  return (
    <div className={`inline-flex flex-col items-center select-none text-center ${className}`} dir="ltr">
      <div className={`relative ${sizeMap.imgWidth} flex items-center justify-center`}>
        {isCustomTenant ? (
          tenantBrand?.logoUrl ? (
            <img
              src={tenantBrand.logoUrl}
              alt={brandTitle}
              className="w-full h-full object-contain rounded-xl border border-amber-400/50 bg-slate-900/60"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className={`w-full h-full rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 text-slate-950 font-black flex items-center justify-center shadow-lg border border-amber-300/60 ${sizeMap.badge}`}>
              {initials}
            </div>
          )
        ) : (
          <img
            src={BRAND_LOGO_BASE64}
            alt="Careem Car Rental Official Logo"
            className={`w-full h-full object-contain rounded-lg ${isPrint ? 'mix-blend-multiply filter contrast-125' : 'drop-shadow-[0_2px_8px_rgba(217,178,89,0.3)]'}`}
            referrerPolicy="no-referrer"
          />
        )}
      </div>

      {showPhones && phoneDisplay && (
        <div className="flex flex-col items-center mt-1">
          <span
            className={`${sizeMap.phone} font-mono font-bold tracking-wider`}
            style={{ color: isPrint ? '#0f172a' : '#cbd5e1' }}
          >
            {phoneDisplay}
          </span>
          <span className="text-[7px] font-bold tracking-[0.2em] text-amber-600 mt-0.5 uppercase">
            — EGYPT • مصر —
          </span>
        </div>
      )}
    </div>
  );
};
