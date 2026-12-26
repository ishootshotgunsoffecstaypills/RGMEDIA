import React, { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Film, Image as ImageIcon, LogIn, Upload, X } from 'lucide-react';
import {
  uploadRealVideo,
  validateThumbnailFile,
  validateVideoFile,
} from '../services/supabaseMedia';
import { VideoCategory, VideoItem } from '../types';
import { formatTime } from '../utils/formatters';

interface UploadModalProps {
  isOpen: boolean;
  currentUser: User | null;
  authorName: string;
  onClose: () => void;
  onRequireAuth: () => void;
  onPublish: (video: VideoItem) => void;
}

const ACCENT_PRESETS = [
  { label: 'Amarillo R&G', value: '#e0a800' },
  { label: 'Azul Clásico', value: '#167ac6' },
  { label: 'Rojo Carmesí', value: '#cc181e' },
  { label: 'Verde Bosque', value: '#2b7a3d' },
  { label: 'Grafito', value: '#374151' },
];

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  currentUser,
  authorName,
  onClose,
  onRequireAuth,
  onPublish,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<VideoCategory>('Entretenimiento');
  const [duration, setDuration] = useState('0:30');
  const [accent, setAccent] = useState(ACCENT_PRESETS[0].value);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!thumbnailFile) {
      setThumbnailPreview(null);
      return;
    }
    const objUrl = URL.createObjectURL(thumbnailFile);
    setThumbnailPreview(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [thumbnailFile]);

  if (!isOpen) return null;

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateVideoFile(file);
    if (err) {
      setError(err);
      e.target.value = '';
      return;
    }
    setError('');
    setVideoFile(file);

    // Auto-read video duration from metadata when available
    const probe = document.createElement('video');
    const url = URL.createObjectURL(file);
    probe.preload = 'metadata';
    probe.src = url;
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        setDuration(formatTime(Math.round(probe.duration)));
      }
      URL.revokeObjectURL(url);
    };
    probe.onerror = () => URL.revokeObjectURL(url);
  };

  const handleThumbnailFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateThumbnailFile(file);
    if (err) {
      setError(err);
      e.target.value = '';
      return;
    }
    setError('');
    setThumbnailFile(file);
  };

  const resetAndClose = () => {
    setTitle('');
    setDescription('');
    setDuration('0:30');
    setVideoFile(null);
    setThumbnailFile(null);
    setProgressLabel('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onClose();
      onRequireAuth();
      return;
    }
    if (!title.trim()) {
      setError('Escribe un título para el video.');
      return;
    }
    if (!videoFile) {
      setError('Selecciona un archivo de video real (MP4, WebM, OGG o MOV).');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const cleanDuration = /^\d{1,2}:\d{2}(:\d{2})?$/.test(duration.trim())
        ? duration.trim()
        : '0:30';

      const published = await uploadRealVideo({
        userId: currentUser.id,
        authorName,
        title: title.trim(),
        description: description.trim(),
        category,
        duration: cleanDuration,
        accentColor: accent,
        videoFile,
        thumbnailFile,
        onProgress: setProgressLabel,
      });

      onPublish(published);
      resetAndClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo subir el video. Verifica los buckets y tablas de Supabase.'
      );
    } finally {
      setUploading(false);
      setProgressLabel('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[540px] max-h-[92vh] overflow-y-auto bg-white border border-[#ccc] shadow-[0_6px_24px_rgba(0,0,0,0.3)]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0a800] bg-[#ffcc00]">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#1a1a1a]">
            <Upload className="w-4 h-4" />
            Subir video a R&G Media
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={uploading}
            aria-label="Cerrar ventana de subida"
            className="p-1 text-[#1a1a1a]/80 hover:text-[#1a1a1a] disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!currentUser ? (
          <div className="p-6 text-center space-y-3 text-[13px]">
            <p className="text-[#333] leading-relaxed">
              Inicia sesión o regístrate para subir archivos de video y miniaturas reales a los
              buckets de Supabase.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="rg-classic-btn px-3 py-1.5 text-[12px] rounded-[2px]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequireAuth();
                }}
                className="px-4 py-1.5 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px] flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                Iniciar sesión / Registrarse
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-[13px]">
            {error && (
              <div className="p-2.5 text-[12px] bg-[#fef2f2] border border-[#fca5a5] text-[#991b1b] rounded-[2px]">
                {error}
              </div>
            )}

            {/* Video File Input */}
            <div>
              <label className="block font-bold text-[#333] mb-1">
                Archivo de video * <span className="font-normal text-[#767676]">(bucket: videos)</span>
              </label>
              <label className="flex items-center justify-between gap-3 px-3 py-2.5 border border-dashed border-[#bbb] bg-[#fafafa] hover:bg-[#fff9db] hover:border-[#e0a800] cursor-pointer rounded-[2px] transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  <Film className="w-4 h-4 text-[#a67400] shrink-0" />
                  <span className="text-[12px] text-[#333] truncate">
                    {videoFile
                      ? `${videoFile.name} (${(videoFile.size / (1024 * 1024)).toFixed(1)} MB)`
                      : 'Seleccionar MP4, WebM, OGG o MOV (máx. 100 MB)'}
                  </span>
                </div>
                <span className="rg-classic-btn px-2 py-1 text-[11px] rounded-[2px] shrink-0">
                  Elegir
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/ogg,video/quicktime"
                  onChange={handleVideoFileChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>

            {/* Thumbnail File Input */}
            <div>
              <label className="block font-bold text-[#333] mb-1">
                Miniatura <span className="font-normal text-[#767676]">(opcional · bucket: thumbnails)</span>
              </label>
              <div className="flex items-center gap-3">
                <label className="flex-1 flex items-center justify-between gap-3 px-3 py-2 border border-dashed border-[#bbb] bg-[#fafafa] hover:bg-[#fff9db] hover:border-[#e0a800] cursor-pointer rounded-[2px] transition-colors min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <ImageIcon className="w-4 h-4 text-[#a67400] shrink-0" />
                    <span className="text-[12px] text-[#333] truncate">
                      {thumbnailFile
                        ? thumbnailFile.name
                        : 'JPG, PNG, WebP o GIF (máx. 5 MB)'}
                    </span>
                  </div>
                  <span className="rg-classic-btn px-2 py-1 text-[11px] rounded-[2px] shrink-0">
                    Elegir
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleThumbnailFileChange}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>

                {thumbnailPreview && (
                  <img
                    src={thumbnailPreview}
                    alt="Vista previa de miniatura"
                    className="w-[78px] h-[44px] object-cover border border-[#ccc] shrink-0 bg-black"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#333] mb-1">Título del video *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                disabled={uploading}
                placeholder="Ej. Mi primer video en R&G Media"
                className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#333] mb-1">Descripción</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={uploading}
                placeholder="Cuenta brevemente de qué trata tu video..."
                className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#333] mb-1">Categoría</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VideoCategory)}
                  disabled={uploading}
                  className="w-full px-2 py-1.5 border border-[#ccc] bg-white text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
                >
                  <option value="Entretenimiento">Entretenimiento</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Música">Música</option>
                  <option value="Cine y Animación">Cine y Animación</option>
                  <option value="Ciencia y Tecnología">Ciencia y Tecnología</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#333] mb-1">Duración (auto)</label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  disabled={uploading}
                  placeholder="0:30"
                  className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] tabular-nums focus:outline-none focus:border-[#167ac6]"
                />
              </div>
            </div>

            {!thumbnailFile && (
              <div>
                <label className="block font-bold text-[#333] mb-1.5">
                  Color de respaldo (si no subes miniatura)
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setAccent(preset.value)}
                      className={`px-2 py-1 text-[11px] rounded-[2px] border flex items-center gap-1.5 ${
                        accent === preset.value
                          ? 'border-[#222] bg-[#f5f5f5] font-bold'
                          : 'border-[#ddd] hover:border-[#999]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-[1px] inline-block"
                        style={{ backgroundColor: preset.value }}
                      />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {progressLabel && (
              <div className="p-2 text-[12px] bg-[#fff9db] border border-[#e0a800] text-[#4a3600] rounded-[2px]">
                {progressLabel}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eee]">
              <button
                type="button"
                onClick={resetAndClose}
                disabled={uploading}
                className="rg-classic-btn px-3 py-1.5 text-[12px] rounded-[2px]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="px-4 py-1.5 bg-[#ffcc00] hover:bg-[#f0b400] disabled:opacity-60 border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px]"
              >
                {uploading ? 'Subiendo...' : 'Publicar en Supabase'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
