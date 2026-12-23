/**
 * Logo oficial del Hotel Rosalinda Campestre del Llano (public/logo/).
 * - logo-rosalinda.png: letras oscuras, para fondos claros.
 * - logo-rosalinda-claro.png: letras claras, para fondos oscuros o sobre fotos.
 */
export function LogoImage({ light = false, height = 64, className = '' }: { light?: boolean; height?: number; className?: string }) {
  return (
    <img
      src={light ? '/logo/logo-rosalinda-claro.png' : '/logo/logo-rosalinda.png'}
      alt="Hotel Rosalinda Campestre del Llano"
      width={Math.round((height * 377) / 240)}
      height={height}
      className={`logo-img ${className}`}
      decoding="async"
    />
  );
}

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <span className={`logo ${compact ? 'logo--compact' : ''}`}>
      <LogoImage light={light} height={compact ? 50 : 66} />
    </span>
  );
}

/** Logo del Glamping Paihuen (sello circular negro y dorado, public/logo/logo-paihuen.png). */
export function PaihuenLogo({ size = 56, className = '' }: { size?: number; className?: string }) {
  return <img src="/logo/logo-paihuen.png" alt="Glamping Paihuen" width={size} height={size} className={`paihuen-logo ${className}`} decoding="async" />;
}
