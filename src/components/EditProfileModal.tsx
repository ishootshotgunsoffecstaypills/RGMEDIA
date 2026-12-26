import React, { useEffect, useState } from 'react';
import { Camera, Pencil, Trash2, X } from 'lucide-react';
import {
  updateChannelProfile,
  uploadProfileAvatar,
  validateThumbnailFile,
} from '../services/supabaseMedia';
import { ProfileInfo } from '../types';
import { UserAvatar } from './UserAvatar';

interface EditProfileModalProps {
  isOpen: boolean;
  userId: string;
  profile: ProfileInfo;
  onClose: () => void;
  onSaved: (updated: ProfileInfo) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  userId,
  profile,
  onClose,
  onSaved,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [description, setDescription] = useState(profile.description);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(profile.avatarUrl);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDisplayName(profile.displayName);
      setDescription(profile.description);
      setAvatarFile(null);
      setPreviewUrl(profile.avatarUrl);
      setRemoveAvatar(false);
      setError('');
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (!avatarFile) return;
    const objUrl = URL.createObjectURL(avatarFile);
    setPreviewUrl(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [avatarFile]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationError = validateThumbnailFile(file);
    if (validationError) {
      setError(validationError.replace('miniatura', 'imagen'));
      e.target.value = '';
      return;
    }
    setError('');
    setRemoveAvatar(false);
    setAvatarFile(file);
  };

  const handleRemovePhoto = () => {
    setAvatarFile(null);
    setPreviewUrl(undefined);
    setRemoveAvatar(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('El nombre del canal no puede estar vacío.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      let finalAvatarUrl: string | null = removeAvatar ? null : profile.avatarUrl || null;
      if (avatarFile) {
        finalAvatarUrl = await uploadProfileAvatar(userId, avatarFile);
      }

      const updated = await updateChannelProfile({
        userId,
        displayName: displayName.trim(),
        description: description.trim(),
        avatarUrl: finalAvatarUrl,
      });

      onSaved(updated);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudieron guardar los cambios del canal.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[480px] bg-white border border-[#ccc] shadow-[0_6px_24px_rgba(0,0,0,0.3)] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0a800] bg-[#ffcc00]">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#1a1a1a]">
            <Pencil className="w-4 h-4" />
            Editar canal y perfil
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar ventana"
            className="p-1 text-[#1a1a1a]/80 hover:text-[#1a1a1a] disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4 text-[13px]">
          {error && (
            <div className="p-2.5 text-[12px] bg-[#fef2f2] border border-[#fca5a5] text-[#991b1b] rounded-[2px]">
              {error}
            </div>
          )}

          {/* Profile Photo Picker */}
          <div className="flex items-center gap-4">
            <UserAvatar
              name={displayName || 'Usuario R&G'}
              avatarUrl={previewUrl}
              sizeClass="w-[76px] h-[76px]"
              textClass="text-[24px]"
            />

            <div className="space-y-1.5 min-w-0">
              <div className="font-bold text-[#333] text-[12.5px]">Foto de perfil</div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="rg-classic-btn px-3 py-1.5 text-[12px] font-medium rounded-[2px] inline-flex items-center gap-1.5 cursor-pointer">
                  <Camera className="w-3.5 h-3.5 text-[#555]" />
                  Cambiar foto
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    disabled={saving}
                    className="sr-only"
                  />
                </label>

                {previewUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={saving}
                    className="px-2.5 py-1.5 text-[11px] text-[#991b1b] border border-[#e5c7c7] hover:bg-[#fef2f2] rounded-[2px] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Quitar
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#767676]">JPG, PNG, WebP o GIF (máx. 5 MB).</p>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#333] mb-1">Nombre del canal</label>
            <input
              type="text"
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={saving}
              placeholder="Ej. Mi Canal R&G"
              className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-[#333]">Descripción del canal</label>
              <span className="text-[11px] text-[#767676] tabular-nums">
                {description.length}/500
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={saving}
              placeholder="Cuéntale a tus visitantes de qué trata tu canal..."
              className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6] resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eee]">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rg-classic-btn px-3 py-1.5 text-[12px] rounded-[2px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 bg-[#ffcc00] hover:bg-[#f0b400] disabled:opacity-60 border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px]"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
