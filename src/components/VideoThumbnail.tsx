import {
  BookOpen,
  Database,
  FileCheck2,
  GraduationCap,
  Landmark,
  Package,
  Play,
  Receipt,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react';
import type { VideoLecture } from '../types/erp';

const MODULE_ICONS: { match: RegExp; icon: LucideIcon }[] = [
  { match: /sale/i, icon: Receipt },
  { match: /purchase/i, icon: ShoppingCart },
  { match: /bank/i, icon: Landmark },
  { match: /filing|gst|tax/i, icon: FileCheck2 },
  { match: /master|data/i, icon: Database },
  { match: /inventory|stock/i, icon: Package },
  { match: /note|taught/i, icon: BookOpen },
];

function iconForModule(module: string): LucideIcon {
  return MODULE_ICONS.find((m) => m.match.test(module))?.icon ?? GraduationCap;
}

/** Default lecture thumbnail: gradient + lecture-screen illustration + module icon (no external images). */
export default function VideoThumbnail({
  video,
  className = 'h-40',
  children,
}: {
  video: Pick<VideoLecture, 'module' | 'gradient' | 'title'>;
  className?: string;
  children?: React.ReactNode;
}) {
  const Icon = iconForModule(video.module);

  return (
    <div
      className={`relative isolate flex items-center justify-center overflow-hidden bg-gradient-to-br ${
        video.gradient || 'from-blue-600 to-indigo-700'
      } ${className}`}
      role="img"
      aria-label={`${video.title} – lecture thumbnail`}
    >
      <div className="grid-pattern absolute inset-0 -z-10 opacity-70" />
      <div className="absolute -left-10 -top-12 -z-10 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
      <div className="absolute -bottom-16 right-10 -z-10 h-40 w-40 rounded-full bg-black/20 blur-2xl" />

      {/* Lecture screen illustration */}
      <svg
        viewBox="0 0 220 140"
        className="absolute bottom-0 right-2 -z-10 h-[88%] w-auto opacity-90"
        aria-hidden="true"
      >
        <rect x="46" y="22" width="150" height="92" rx="9" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.45)" />
        <rect x="46" y="22" width="150" height="14" rx="9" fill="rgba(255,255,255,0.22)" />
        <circle cx="58" cy="29" r="2.4" fill="rgba(255,255,255,0.7)" />
        <circle cx="67" cy="29" r="2.4" fill="rgba(255,255,255,0.5)" />
        <circle cx="76" cy="29" r="2.4" fill="rgba(255,255,255,0.35)" />
        <rect x="58" y="46" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.6)" />
        <rect x="58" y="57" width="38" height="4" rx="2" fill="rgba(255,255,255,0.35)" />
        <rect x="58" y="67" width="46" height="4" rx="2" fill="rgba(255,255,255,0.35)" />
        <rect x="58" y="77" width="30" height="4" rx="2" fill="rgba(255,255,255,0.35)" />
        <rect x="124" y="84" width="10" height="22" rx="2" fill="rgba(255,255,255,0.55)" />
        <rect x="140" y="72" width="10" height="34" rx="2" fill="rgba(255,255,255,0.75)" />
        <rect x="156" y="60" width="10" height="46" rx="2" fill="rgba(255,255,255,0.55)" />
        <rect x="172" y="50" width="10" height="56" rx="2" fill="rgba(255,255,255,0.4)" />
        <path d="M96 114h50l8 12H88z" fill="rgba(255,255,255,0.22)" />
      </svg>

      {/* Module icon watermark */}
      <Icon className="absolute left-4 top-4 -z-10 h-14 w-14 text-white/25" strokeWidth={1.5} />

      {/* Legibility overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/45 via-transparent to-black/10" />

      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-pop ring-4 ring-white/25 transition group-hover:scale-110">
        <Play className="ml-0.5 h-5 w-5 fill-slate-900" />
      </span>

      {children}
    </div>
  );
}
