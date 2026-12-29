/** Crédito de desarrollo: Powered by Black Rabbit */
export default function Firma({ className = '' }: { className?: string }) {
  return (
    <p className={`firma ${className}`}>
      Powered by
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path fill="currentColor" d="M8.3 1.2c1.6 0 2.9 3 3.3 6.6h.8c.4-3.600 1.700-6.600 3.300-6.600 1.900 0 2.300 4.300.6 8.300 1.800 1.200 2.900 3.200 2.900 5.500 0 4.200-3.100 7.300-7.200 7.300S4.800 19.200 4.800 15c0-2.300 1.100-4.300 2.900-5.500-1.700-4-1.300-8.300.6-8.300Z" />
        <circle cx="9.200" cy="14.600" r="1.100" fill="var(--navy)" /><circle cx="14.800" cy="14.600" r="1.100" fill="var(--navy)" />
      </svg>
      <strong>Black Rabbit</strong>
    </p>
  );
}
