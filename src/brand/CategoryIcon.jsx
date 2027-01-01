// Stand-in icons for projects without their own, drawn with the same single
// round pen as the wordmark.
const DRAWINGS = {
  // A home screen, with a ball in the last slot.
  apps: (
    <>
      <rect x="3.5" y="3.7" width="6.9" height="6.7" rx="2.1" transform="rotate(-3 7 7)" />
      <rect x="13.7" y="3.5" width="6.7" height="6.9" rx="2.1" transform="rotate(2 17 7)" />
      <rect x="3.6" y="13.7" width="6.8" height="6.7" rx="2.1" transform="rotate(2 7 17)" />
      <circle cx="17.1" cy="17.1" r="3.5" fill="currentColor" />
    </>
  ),
  // Two sliders, nudged off their defaults.
  tweaks: (
    <>
      <path d="M3.2 7.3c.8-.3 1.6-.3 2.5 0" />
      <circle cx="8.5" cy="7.3" r="2.7" />
      <path d="M11.3 7.3c3.2.7 6.2.5 9.5-.2" />
      <path d="M3.2 16.8c3.3-.7 6.3-.6 9.5 0" />
      <circle cx="15.5" cy="16.8" r="2.7" fill="currentColor" />
      <path d="M18.3 16.8c.8.3 1.6.2 2.5-.1" />
    </>
  ),
  // A shell prompt, waiting.
  tools: (
    <>
      <path d="M4.8 6.3c1.7 1.9 3.5 3.6 5.6 5.3.3.3.3.5 0 .8-1.9 1.6-3.8 3.3-5.6 5.3" />
      <path d="M12.6 17.5c2.3-.7 4.3.5 6.8-.3" />
    </>
  ),
};

export default function CategoryIcon({ category }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-black/5 bg-neutral-100 text-neutral-700 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200"
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {DRAWINGS[category]}
      </svg>
    </span>
  );
}
