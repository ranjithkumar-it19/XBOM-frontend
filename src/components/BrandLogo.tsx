export function BrandLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
        ? 'w-11 h-11 rounded-xl'
        : 'w-9 h-9 rounded-xl';

  const svgDims = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={`${dims} bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/25 ring-1 ring-white/20 shrink-0`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`${svgDims} text-white`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Hexagonal outer frame */}
        <path
          d="M12 2.5L20.2 7.25V16.75L12 21.5L3.8 16.75V7.25L12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeOpacity="0.9"
        />
        {/* Interlocking X-BOM cross */}
        <path
          d="M8.5 8.5L15.5 15.5M15.5 8.5L8.5 15.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Center quantum node */}
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      </svg>
    </div>
  );
}
