import React, { useState } from 'react';
import { Check, Clock, Film, Music, Gamepad2, Play } from 'lucide-react';
import { sanitizeMediaUrl } from '../lib/supabase';
import { ThumbnailArtId, VideoItem } from '../types';

interface VideoThumbnailProps {
  video: VideoItem;
  className?: string;
  showBadges?: boolean;
  isWatchLater?: boolean;
  onToggleWatchLater?: (e: React.MouseEvent, videoId: string) => void;
  onClick?: () => void;
  size?: 'grid' | 'compact' | 'player';
}

function ProceduralArt({ artId, title, accent }: { artId: ThumbnailArtId; title: string; accent?: string }) {
  switch (artId) {
    case 'pawn_mystery':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="pm-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2c1d11" />
              <stop offset="100%" stopColor="#5a391e" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#pm-bg)" />
          <circle cx="160" cy="90" r="76" fill="#d9a84e" opacity="0.16" />
          <circle cx="160" cy="90" r="58" fill="none" stroke="#f0c772" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="160" cy="90" r="40" fill="none" stroke="#f7e2b2" strokeWidth="1.2" opacity="0.7" />
          <line x1="88" y1="90" x2="232" y2="90" stroke="#f0c772" strokeWidth="1" opacity="0.5" />
          <line x1="160" y1="18" x2="160" y2="162" stroke="#f0c772" strokeWidth="1" opacity="0.5" />
          <circle cx="132" cy="70" r="4" fill="#ffe6a3" />
          <circle cx="188" cy="108" r="5" fill="#fbbf24" />
          <circle cx="176" cy="60" r="3" fill="#fff7d6" />
          <rect x="14" y="16" width="106" height="22" fill="#cc181e" rx="2" />
          <text x="67" y="31" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold" fontFamily="Arial">
            RAREZA 1912
          </text>
          <text x="16" y="158" fill="#fef3c7" fontSize="16" fontWeight="bold" fontFamily="Arial">
            ¿REAL O FALSO?
          </text>
        </svg>
      );
    case 'cinema_trailer':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="ct-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090d16" />
              <stop offset="65%" stopColor="#1b263b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#ct-sky)" />
          <circle cx="230" cy="60" r="34" fill="#fbbf24" opacity="0.9" />
          <circle cx="218" cy="54" r="30" fill="#101827" />
          <path d="M0 140 L30 140 L30 96 L56 96 L56 122 L84 122 L84 82 L120 82 L120 140 L165 140 L165 104 L196 104 L196 140 L240 140 L240 112 L278 112 L278 140 L320 140 L320 180 L0 180 Z" fill="#05070c" />
          <text x="20" y="114" fill="#fde68a" fontSize="22" fontWeight="bold" letterSpacing="1" fontFamily="Arial">
            TRÁILER
          </text>
          <text x="20" y="133" fill="#ffffff" fontSize="13" fontWeight="bold" letterSpacing="2" fontFamily="Arial">
            FINAL · HD
          </text>
        </svg>
      );
    case 'creepypasta_eye':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#0c0c0d" />
          <radialGradient id="cp-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7f1d1d" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <rect width="320" height="180" fill="url(#cp-glow)" />
          <ellipse cx="160" cy="90" rx="92" ry="48" fill="#e5e5e5" />
          <circle cx="160" cy="90" r="34" fill="#27272a" />
          <circle cx="160" cy="90" r="17" fill="#09090b" />
          <circle cx="148" cy="78" r="6" fill="#fff" opacity="0.85" />
          <text x="266" y="72" fill="#ef4444" fontSize="54" fontWeight="bold" fontFamily="Arial">
            ?
          </text>
          <text x="18" y="156" fill="#e5e5e5" fontSize="13" fontWeight="bold" fontFamily="Arial">
            ARCHIVO 2006
          </text>
        </svg>
      );
    case 'sketch_comedy':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#faf7f2" />
          <circle cx="96" cy="94" r="44" fill="#fde68a" stroke="#1f2937" strokeWidth="3.5" />
          <circle cx="82" cy="84" r="5" fill="#1f2937" />
          <circle cx="110" cy="84" r="5" fill="#1f2937" />
          <path d="M80 108 Q96 122 112 108" fill="none" stroke="#1f2937" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M188 134 C190 66 254 52 260 120 Z" fill="#86efac" stroke="#1f2937" strokeWidth="3.5" />
          <circle cx="218" cy="88" r="4.5" fill="#1f2937" />
          <path d="M228 106 L252 100" stroke="#1f2937" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M148 56 L172 44 M154 70 L182 68" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          <rect x="16" y="16" width="44" height="24" fill="#1f2937" rx="3" />
          <text x="38" y="33" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold" fontFamily="Arial">
            #86
          </text>
        </svg>
      );
    case 'noir_hd_clip':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="nh-bg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="50%" stopColor="#3f2718" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#nh-bg)" />
          <polygon points="160,0 70,180 250,180" fill="#f59e0b" opacity="0.22" />
          <rect x="0" y="0" width="320" height="18" fill="#000" />
          <rect x="0" y="162" width="320" height="18" fill="#000" />
          <circle cx="160" cy="84" r="32" fill="#1c1917" />
          <path d="M108 162 Q160 112 212 162 Z" fill="#141414" />
          <rect x="16" y="130" width="44" height="20" fill="#fff" rx="2" />
          <text x="38" y="144" textAnchor="middle" fill="#000" fontSize="11" fontWeight="bold" fontFamily="Arial">
            HD
          </text>
          <text x="68" y="144" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="Arial">
            ESCENA 3/6
          </text>
        </svg>
      );
    case 'retro_concert':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="rc-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="55%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#rc-bg)" />
          <polygon points="40,0 130,180 90,180" fill="#fde047" opacity="0.2" />
          <polygon points="280,0 190,180 230,180" fill="#67e8f9" opacity="0.22" />
          <rect x="44" y="42" width="110" height="96" fill="none" stroke="#fff" strokeWidth="3" opacity="0.7" />
          <circle cx="99" cy="84" r="22" fill="#0f172a" />
          <path d="M68 138 Q99 102 130 138 Z" fill="#0f172a" />
          <text x="172" y="84" fill="#fff" fontSize="22" fontWeight="bold" fontFamily="Arial">
            CLIPS
          </text>
          <text x="172" y="110" fill="#fde047" fontSize="18" fontWeight="bold" fontFamily="Arial">
            SIN CONTEXTO
          </text>
          <text x="172" y="132" fill="#e0f2fe" fontSize="12" fontWeight="bold" fontFamily="Arial">
            EDICIÓN #14
          </text>
        </svg>
      );
    case 'charity_stream':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#1e293b" />
          <rect x="14" y="14" width="190" height="152" fill="#334155" rx="4" />
          <circle cx="109" cy="76" r="28" fill="#cbd5e1" />
          <path d="M62 152 Q109 106 156 152 Z" fill="#0284c7" />
          <rect x="216" y="14" width="90" height="58" fill="#0f172a" rx="4" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="261" cy="38" r="13" fill="#fde68a" />
          <rect x="216" y="86" width="90" height="44" fill="#16a34a" rx="4" />
          <text x="261" y="106" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="Arial">
            APOYO
          </text>
          <text x="261" y="121" textAnchor="middle" fill="#dcfce7" fontSize="13" fontWeight="bold" fontFamily="Arial">
            $500
          </text>
          <rect x="216" y="142" width="90" height="22" fill="#cc181e" rx="3" />
          <text x="261" y="157" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="Arial">
            EN VIVO
          </text>
        </svg>
      );
    case 'reaction_duo':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect x="0" y="0" width="160" height="180" fill="#7c2d12" />
          <rect x="160" y="0" width="160" height="180" fill="#1f2937" />
          <line x1="160" y1="0" x2="160" y2="180" stroke="#fff" strokeWidth="3" />
          <circle cx="80" cy="80" r="34" fill="#fed7aa" />
          <circle cx="68" cy="74" r="4" fill="#1f2937" />
          <circle cx="92" cy="74" r="4" fill="#1f2937" />
          <rect x="66" y="92" width="28" height="12" rx="6" fill="#7c2d12" />
          <circle cx="240" cy="80" r="34" fill="#fecaca" />
          <circle cx="228" cy="72" r="4" fill="#1f2937" />
          <circle cx="252" cy="72" r="4" fill="#1f2937" />
          <ellipse cx="240" cy="98" rx="14" ry="9" fill="#991b1b" />
          <text x="80" y="156" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold" fontFamily="Arial">
            RÍE = PIERDE
          </text>
          <text x="240" y="156" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold" fontFamily="Arial">
            RONDA 3
          </text>
        </svg>
      );
    case 'tabletop_cards':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#14532d" />
          <rect x="42" y="28" width="96" height="128" rx="8" fill="#111827" transform="rotate(-8 90 92)" stroke="#fff" strokeWidth="2" />
          <text x="88" y="80" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold" transform="rotate(-8 90 92)" fontFamily="Arial">
            RONDA
          </text>
          <text x="88" y="102" textAnchor="middle" fill="#fbbf24" fontSize="16" fontWeight="bold" transform="rotate(-8 90 92)" fontFamily="Arial">
            FINAL
          </text>
          <rect x="172" y="24" width="96" height="128" rx="8" fill="#ffffff" transform="rotate(7 220 88)" stroke="#d1d5db" strokeWidth="2" />
          <text x="220" y="78" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="bold" transform="rotate(7 220 88)" fontFamily="Arial">
            COMODÍN
          </text>
          <text x="220" y="106" textAnchor="middle" fill="#cc181e" fontSize="22" fontWeight="bold" transform="rotate(7 220 88)" fontFamily="Arial">
            ★
          </text>
        </svg>
      );
    case 'war_map_fps':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="wm-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="55%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#wm-bg)" />
          <path d="M0 130 L60 95 L130 118 L210 74 L320 112 L320 180 L0 180 Z" fill="#1e293b" />
          <line x1="160" y1="54" x2="160" y2="126" stroke="#38bdf8" strokeWidth="1.2" opacity="0.7" />
          <line x1="124" y1="90" x2="196" y2="90" stroke="#38bdf8" strokeWidth="1.2" opacity="0.7" />
          <circle cx="160" cy="90" r="18" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.8" />
          <text x="160" y="42" textAnchor="middle" fill="#f8fafc" fontSize="26" fontWeight="bold" letterSpacing="2" fontFamily="Arial">
            BETA 2014
          </text>
          <text x="160" y="156" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="bold" fontFamily="Arial">
            COMBATE 64 JUGADORES
          </text>
        </svg>
      );
    case 'sunset_drive':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="sd-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <rect width="320" height="110" fill="url(#sd-sky)" />
          <circle cx="160" cy="96" r="32" fill="#fff7ed" opacity="0.9" />
          <rect x="0" y="110" width="320" height="70" fill="#1c1917" />
          <polygon points="146,110 174,110 278,180 42,180" fill="#3f3f46" />
          <line x1="160" y1="112" x2="160" y2="180" stroke="#facc15" strokeWidth="4" strokeDasharray="10 10" />
          <text x="18" y="34" fill="#fff" fontSize="14" fontWeight="bold" fontFamily="Arial">
            MODO LIBRE · 18:45
          </text>
        </svg>
      );
    case 'april_fools_gadget':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#f5f5f4" />
          <rect x="18" y="18" width="284" height="144" fill="#1c1917" rx="4" />
          <rect x="44" y="48" width="106" height="84" rx="12" fill="#d4d4d8" />
          <circle cx="76" cy="90" r="14" fill="#18181b" />
          <circle cx="122" cy="80" r="6" fill="#cc181e" />
          <circle cx="122" cy="100" r="6" fill="#16a34a" />
          <text x="228" y="88" textAnchor="middle" fill="#fde047" fontSize="34" fontWeight="bold" fontFamily="Arial">
            ¿?
          </text>
          <text x="228" y="122" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="bold" fontFamily="Arial">
            TOP 10
          </text>
        </svg>
      );
    case 'synthwave_rack':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#111827" />
          <rect x="20" y="34" width="280" height="112" rx="4" fill="#1f2937" stroke="#4b5563" strokeWidth="2" />
          {Array.from({ length: 14 }).map((_, i) => (
            <rect
              key={i}
              x={32 + i * 18.5}
              y={96}
              width="14"
              height="40"
              fill={i % 2 === 0 ? '#f8fafc' : '#e2e8f0'}
              rx="1"
            />
          ))}
          {[1, 2, 4, 5, 6, 8, 9, 11, 12].map((i) => (
            <rect key={i} x={26 + i * 18.5} y={96} width="10" height="24" fill="#0f172a" rx="1" />
          ))}
          <circle cx="52" cy="64" r="10" fill="#374151" stroke="#f97316" strokeWidth="2" />
          <circle cx="88" cy="64" r="10" fill="#374151" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="124" cy="64" r="10" fill="#374151" stroke="#a855f7" strokeWidth="2" />
          <rect x="160" y="50" width="124" height="28" fill="#020617" rx="2" />
          <path d="M166 64 Q180 48 194 64 T222 64 T250 64 T278 64" fill="none" stroke="#34d399" strokeWidth="2.5" />
        </svg>
      );
    case 'vinyl_shop':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#78350f" />
          <rect x="28" y="28" width="124" height="124" fill="#fef3c7" />
          <circle cx="184" cy="90" r="60" fill="#18181b" />
          <circle cx="184" cy="90" r="46" fill="none" stroke="#27272a" strokeWidth="2" />
          <circle cx="184" cy="90" r="34" fill="none" stroke="#27272a" strokeWidth="2" />
          <circle cx="184" cy="90" r="18" fill="#dc2626" />
          <circle cx="184" cy="90" r="4" fill="#fafaf9" />
          <text x="42" y="64" fill="#451a03" fontSize="16" fontWeight="bold" fontFamily="Arial">
            VINILOS
          </text>
          <text x="42" y="84" fill="#92400e" fontSize="12" fontWeight="bold" fontFamily="Arial">
            ED. LIMITADA
          </text>
        </svg>
      );
    case 'drum_studio':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#27272a" />
          <circle cx="96" cy="68" r="42" fill="#fde68a" stroke="#b45309" strokeWidth="4" />
          <circle cx="96" cy="68" r="6" fill="#451a03" />
          <circle cx="184" cy="108" r="38" fill="#f8fafc" stroke="#9ca3af" strokeWidth="5" />
          <circle cx="248" cy="66" r="30" fill="#fcd34d" stroke="#a16207" strokeWidth="3" />
          <line x1="120" y1="158" x2="180" y2="96" stroke="#d6d3d1" strokeWidth="4" strokeLinecap="round" />
          <line x1="252" y1="158" x2="196" y2="104" stroke="#d6d3d1" strokeWidth="4" strokeLinecap="round" />
          <text x="18" y="156" fill="#fff" fontSize="13" fontWeight="bold" fontFamily="Arial">
            TOMA ÚNICA
          </text>
        </svg>
      );
    case 'orchestra_notes':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#f4efe6" />
          {[42, 60, 78, 96, 114].map((y) => (
            <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#44403c" strokeWidth="1.5" opacity="0.65" />
          ))}
          <circle cx="72" cy="96" r="9" fill="#1c1917" />
          <line x1="80" y1="96" x2="80" y2="38" stroke="#1c1917" strokeWidth="3.5" />
          <circle cx="136" cy="78" r="9" fill="#cc181e" />
          <line x1="144" y1="78" x2="144" y2="28" stroke="#cc181e" strokeWidth="3.5" />
          <circle cx="204" cy="60" r="9" fill="#1c1917" />
          <line x1="212" y1="60" x2="212" y2="18" stroke="#1c1917" strokeWidth="3.5" />
          <path d="M80 38 L212 18" stroke="#1c1917" strokeWidth="6" />
          <text x="20" y="156" fill="#1c1917" fontSize="16" fontWeight="bold" fontFamily="Georgia, serif">
            ¿Aburrida? Escucha esto.
          </text>
        </svg>
      );
    case 'indie_festival':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <defs>
            <linearGradient id="if-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="60%" stopColor="#be185d" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#if-bg)" />
          <circle cx="160" cy="84" r="38" fill="#fef08a" opacity="0.35" />
          <path d="M0 180 L0 132 Q30 116 58 138 Q86 118 118 136 Q152 108 184 134 Q216 116 250 138 Q286 112 320 134 L320 180 Z" fill="#09090b" />
          <text x="160" y="64" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold" fontFamily="Arial">
            VERANO EN VIVO
          </text>
          <text x="160" y="88" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="Arial">
            RESUMEN DEL FESTIVAL
          </text>
        </svg>
      );
    case 'film_reel_essay':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" aria-hidden="true">
          <rect width="320" height="180" fill="#18181b" />
          {Array.from({ length: 12 }).map((_, i) => (
            <React.Fragment key={i}>
              <rect x={10 + i * 26} y="10" width="14" height="14" rx="2" fill="#3f3f46" />
              <rect x={10 + i * 26} y="156" width="14" height="14" rx="2" fill="#3f3f46" />
            </React.Fragment>
          ))}
          <rect x="20" y="34" width="280" height="112" fill="#27272a" />
          <circle cx="160" cy="90" r="40" fill="none" stroke="#f59e0b" strokeWidth="3" />
          <text x="160" y="99" textAnchor="middle" fill="#f59e0b" fontSize="28" fontWeight="bold" fontFamily="Arial">
            35mm
          </text>
        </svg>
      );
    case 'user_upload':
    default:
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white"
          style={{
            background: `linear-gradient(135deg, ${accent || '#167ac6'} 0%, #1f2937 100%)`,
          }}
        >
          <Play className="w-10 h-10 opacity-90 mb-2 fill-white" />
          <span className="text-xs font-bold leading-snug line-clamp-2 max-w-[90%]">{title}</span>
        </div>
      );
  }
}

export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  video,
  className = '',
  showBadges = true,
  isWatchLater = false,
  onToggleWatchLater,
  onClick,
  size = 'grid',
}) => {
  const [imgError, setImgError] = useState(false);

  const CategoryIcon =
    video.category === 'Gaming' ? Gamepad2 : video.category === 'Música' ? Music : Film;

  const safeImgUrl = sanitizeMediaUrl(video.imageUrl);

  const mediaContent = (
    <>
      {safeImgUrl && !imgError ? (
        <img
          src={safeImgUrl}
          alt={video.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      ) : video.artId ? (
        <div className="w-full h-full transition-transform duration-200 group-hover:scale-[1.02]">
          <ProceduralArt artId={video.artId} title={video.title} accent={video.uploadAccent} />
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2b2b2b] to-[#111] text-white/80 p-2 text-center">
          <CategoryIcon className="w-7 h-7 mb-1 opacity-75" />
          <span className="text-[11px] font-medium line-clamp-2">{video.title}</span>
        </div>
      )}

      {showBadges && (
        <>
          {video.isHD && size === 'grid' && (
            <span className="absolute top-1 left-1 bg-black/75 text-white text-[9px] font-bold px-1 leading-[13px] tracking-tight rounded-[1px] pointer-events-none">
              HD
            </span>
          )}

          <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[11px] font-bold px-1 leading-[15px] rounded-[1px] tabular-nums pointer-events-none">
            {video.duration}
          </span>
        </>
      )}
    </>
  );

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden bg-[#181818] select-none ${className}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={`Reproducir ${video.title}`}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-[#167ac6] focus-visible:outline-offset-[-2px]"
        >
          {mediaContent}
        </button>
      ) : (
        mediaContent
      )}

      {showBadges && onToggleWatchLater && size !== 'player' && (
        <button
          type="button"
          title={isWatchLater ? 'Quitar de Ver más tarde' : 'Ver más tarde'}
          aria-label={isWatchLater ? 'Quitar de Ver más tarde' : 'Ver más tarde'}
          onClick={(e) => onToggleWatchLater(e, video.id)}
          className={`absolute top-1 right-1 z-10 p-1 rounded-[2px] bg-black/80 text-white transition-opacity ${
            isWatchLater ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
          } hover:bg-black`}
        >
          {isWatchLater ? <Check className="w-3.5 h-3.5 text-[#7ddc7d]" /> : <Clock className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  );
};
