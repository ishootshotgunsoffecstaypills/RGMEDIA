import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RectangleHorizontal,
  Settings,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sanitizeMediaUrl } from '../lib/supabase';
import { VideoItem } from '../types';
import { formatTime } from '../utils/formatters';
import { VideoThumbnail } from './VideoThumbnail';

interface ClassicPlayerProps {
  video: VideoItem;
  theaterMode: boolean;
  onToggleTheater: () => void;
  onNextVideo: () => void;
}

const QUALITIES = ['1080p HD', '720p HD', '480p', '360p', 'Auto'];

export const ClassicPlayer: React.FC<ClassicPlayerProps> = ({
  video,
  theaterMode,
  onToggleTheater,
  onNextVideo,
}) => {
  const playerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const htmlVideoRef = useRef<HTMLVideoElement>(null);

  const safeVideoSrc = sanitizeMediaUrl(video.videoUrl);
  const hasRealVideo = Boolean(safeVideoSrc);

  const [isPlaying, setIsPlaying] = useState(!hasRealVideo);
  const [currentTime, setCurrentTime] = useState(hasRealVideo ? 0 : 9);
  const [durationSec, setDurationSec] = useState(video.durationSeconds || 60);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [ccEnabled, setCcEnabled] = useState(false);
  const [quality, setQuality] = useState('720p HD');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flashIcon, setFlashIcon] = useState<'play' | 'pause' | null>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPct, setHoverPct] = useState(0);

  // Reset playback state when video changes
  useEffect(() => {
    setDurationSec(video.durationSeconds || 60);
    setShowQualityMenu(false);
    if (hasRealVideo) {
      setCurrentTime(0);
      setIsPlaying(false);
      if (htmlVideoRef.current) {
        htmlVideoRef.current.currentTime = 0;
        htmlVideoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    } else {
      setCurrentTime(Math.min(9, Math.max(0, video.durationSeconds - 2)));
      setIsPlaying(true);
    }
  }, [video.id, video.durationSeconds, hasRealVideo]);

  // Simulated timer tick only when playing a sample video without real MP4/WebM file
  useEffect(() => {
    if (hasRealVideo || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= durationSec) {
          setIsPlaying(false);
          return durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasRealVideo, isPlaying, durationSec]);

  // Sync volume & mute to real HTML5 video element
  useEffect(() => {
    if (!htmlVideoRef.current) return;
    htmlVideoRef.current.volume = Math.min(1, Math.max(0, volume / 100));
    htmlVideoRef.current.muted = isMuted || volume === 0;
  }, [volume, isMuted, safeVideoSrc]);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const triggerFlash = (icon: 'play' | 'pause') => {
    setFlashIcon(icon);
    window.setTimeout(() => setFlashIcon(null), 450);
  };

  const togglePlay = () => {
    if (hasRealVideo && htmlVideoRef.current) {
      if (htmlVideoRef.current.paused) {
        htmlVideoRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
            triggerFlash('play');
          })
          .catch(() => {});
      } else {
        htmlVideoRef.current.pause();
        setIsPlaying(false);
        triggerFlash('pause');
      }
      return;
    }

    setIsPlaying((prev) => {
      const next = !prev;
      triggerFlash(next ? 'play' : 'pause');
      return next;
    });
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || durationSec <= 0) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const nextSec = Math.round(ratio * durationSec);
    setCurrentTime(nextSec);
    if (hasRealVideo && htmlVideoRef.current) {
      htmlVideoRef.current.currentTime = nextSec;
    }
  };

  const handleProgressMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || durationSec <= 0) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHoverPct(ratio * 100);
    setHoverTime(Math.round(ratio * durationSec));
  };

  const handleFullscreen = async () => {
    if (!playerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await playerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      onToggleTheater();
    }
  };

  const progressPct =
    durationSec > 0 ? Math.min(100, (currentTime / durationSec) * 100) : 0;
  const bufferedPct = Math.min(100, progressPct + 18);

  const activeCue = video.subtitles.find(
    (s) => currentTime >= s.startSec && currentTime <= s.endSec
  );

  return (
    <div
      ref={playerRef}
      className="relative w-full aspect-video bg-black overflow-hidden select-none shadow-[0_1px_3px_rgba(0,0,0,0.28)]"
    >
      {/* Visual Screen Area */}
      <div
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
        onClick={togglePlay}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            togglePlay();
          }
        }}
        className="absolute inset-0 bottom-[34px] overflow-hidden cursor-pointer bg-black flex items-center justify-center"
      >
        {hasRealVideo ? (
          <video
            ref={htmlVideoRef}
            src={safeVideoSrc}
            poster={sanitizeMediaUrl(video.imageUrl)}
            playsInline
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDurationSec(Math.round(d));
            }}
            onTimeUpdate={(e) => setCurrentTime(Math.floor(e.currentTarget.currentTime))}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <div className={`w-full h-full ${isPlaying ? 'rg-playing-motion' : ''}`}>
            <VideoThumbnail
              video={video}
              showBadges={false}
              size="player"
              className="w-full h-full"
            />
          </div>
        )}

        {/* Subtle classic vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10 pointer-events-none" />

        {quality === '360p' && !hasRealVideo && (
          <div className="absolute inset-0 backdrop-blur-[0.6px] pointer-events-none" />
        )}

        {/* Center Play button when paused */}
        {!isPlaying && !flashIcon && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="w-[68px] h-[48px] rounded-[8px] bg-black/75 flex items-center justify-center text-white border border-white/15">
              <Play className="w-7 h-7 fill-white ml-0.5" />
            </div>
          </div>
        )}

        {/* Click feedback flash */}
        {flashIcon && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-16 h-16 rounded-full bg-black/55 flex items-center justify-center text-white">
              {flashIcon === 'play' ? (
                <Play className="w-7 h-7 fill-white ml-0.5" />
              ) : (
                <Pause className="w-7 h-7 fill-white" />
              )}
            </div>
          </div>
        )}

        {/* Classic Subtitles Overlay */}
        {ccEnabled && activeCue && (
          <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none">
            <span className="bg-black/80 text-white text-[13px] sm:text-[15px] px-2.5 py-1 text-center leading-snug max-w-[85%]">
              {activeCue.text}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Classic Control Bar */}
      <div className="absolute left-0 right-0 bottom-0 z-20">
        {/* Progress Scrubber Bar */}
        <div
          ref={progressRef}
          onClick={handleSeek}
          onMouseMove={handleProgressMove}
          onMouseLeave={() => setHoverTime(null)}
          className="relative h-[5px] hover:h-[8px] bg-[#444]/85 cursor-pointer transition-[height] duration-100 group"
          role="slider"
          aria-label="Progreso del video"
          aria-valuemin={0}
          aria-valuemax={durationSec}
          aria-valuenow={currentTime}
        >
          {hoverTime !== null && (
            <div
              className="absolute -top-6 -translate-x-1/2 bg-black/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-[1px] pointer-events-none tabular-nums"
              style={{ left: `${hoverPct}%` }}
            >
              {formatTime(hoverTime)}
            </div>
          )}

          <div
            className="absolute top-0 left-0 bottom-0 bg-[#999]/60"
            style={{ width: `${bufferedPct}%` }}
          />
          <div
            className="absolute top-0 left-0 bottom-0 bg-[#ffcc00]"
            style={{ width: `${progressPct}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[12px] h-[12px] rounded-full bg-[#ffcc00] border-2 border-[#1a1a1a] shadow opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `${progressPct}%` }}
          />
        </div>

        {/* Dark Controls Strip */}
        <div className="h-[34px] bg-[#161616] px-2 flex items-center justify-between text-[#e5e5e5]">
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
              title={isPlaying ? 'Pausar' : 'Reproducir'}
              className="w-7 h-7 flex items-center justify-center hover:text-white transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-[15px] h-[15px] fill-current" />
              ) : (
                <Play className="w-[15px] h-[15px] fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextVideo}
              aria-label="Siguiente video"
              title="Siguiente video"
              className="w-7 h-7 flex items-center justify-center hover:text-white transition-colors"
            >
              <SkipForward className="w-[14px] h-[14px] fill-current" />
            </button>

            <div className="flex items-center gap-1.5 group/vol">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted || volume === 0 ? 'Activar sonido' : 'Silenciar'}
                title="Volumen"
                className="w-6 h-7 flex items-center justify-center hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-[15px] h-[15px]" />
                ) : (
                  <Volume2 className="w-[15px] h-[15px]" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                aria-label="Control de volumen"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (val > 0 && isMuted) setIsMuted(false);
                }}
                className="w-[52px] h-[3px] accent-[#e5e5e5] cursor-pointer hidden sm:block"
              />
            </div>

            <div className="text-[11px] font-medium pl-1 whitespace-nowrap tabular-nums">
              <span className="text-white">{formatTime(currentTime)}</span>
              <span className="text-[#888]"> / {formatTime(durationSec)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 relative shrink-0">
            <button
              type="button"
              onClick={() => setCcEnabled((c) => !c)}
              aria-label="Subtítulos"
              title="Subtítulos"
              className={`w-7 h-7 flex items-center justify-center hover:text-white transition-colors relative ${
                ccEnabled ? 'text-white' : 'text-[#bbb]'
              }`}
            >
              <Subtitles className="w-[16px] h-[16px]" />
              {ccEnabled && (
                <span className="absolute bottom-[4px] left-[6px] right-[6px] h-[2px] bg-[#ffcc00]" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowQualityMenu((s) => !s)}
                aria-label="Calidad de video"
                title={`Calidad (${quality})`}
                className="w-7 h-7 flex items-center justify-center hover:text-white transition-colors relative"
              >
                <Settings className="w-[15px] h-[15px]" />
                {quality.includes('HD') && (
                  <span className="absolute top-[3px] right-[1px] bg-[#ffcc00] text-[#1a1a1a] text-[6px] font-bold px-[2px] leading-[8px]">
                    HD
                  </span>
                )}
              </button>

              {showQualityMenu && (
                <div className="absolute right-0 bottom-[38px] w-[130px] bg-[#1a1a1a]/95 border border-[#333] shadow-lg py-1 z-30">
                  <div className="px-2.5 py-1 text-[10px] font-bold text-[#999] border-b border-[#333]">
                    Calidad
                  </div>
                  {QUALITIES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setQuality(q);
                        setShowQualityMenu(false);
                      }}
                      className={`w-full px-2.5 py-1.5 text-left text-[11px] flex items-center justify-between hover:bg-[#333] ${
                        quality === q ? 'text-white font-bold' : 'text-[#ccc]'
                      }`}
                    >
                      <span>{q}</span>
                      {quality === q && <span className="text-[#ffcc00] text-[10px]">●</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheater}
              aria-label="Modo cine"
              title={theaterMode ? 'Vista normal' : 'Modo cine'}
              className="w-7 h-7 hidden lg:flex items-center justify-center hover:text-white transition-colors"
            >
              <RectangleHorizontal className="w-[16px] h-[16px]" />
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Pantalla completa"
              title="Pantalla completa"
              className="w-7 h-7 flex items-center justify-center hover:text-white transition-colors"
            >
              {isFullscreen ? (
                <Minimize className="w-[15px] h-[15px]" />
              ) : (
                <Maximize className="w-[15px] h-[15px]" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
