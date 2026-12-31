export default function BrandMark({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="11" stroke="#22D3EE" strokeWidth="1.5" strokeOpacity="0.85" />
      <circle cx="16" cy="16" r="6.5" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="16" cy="16" r="2.5" fill="#8B5CF6" />
    </svg>
  );
}
