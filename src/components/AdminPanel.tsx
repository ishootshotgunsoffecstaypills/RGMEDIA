import React, { useMemo, useState } from 'react';
import { Check, RefreshCw, Search, Shield, Trash2 } from 'lucide-react';
import { ProfileInfo, VideoItem } from '../types';
import { ChannelBadges } from './ChannelBadges';
import { ConfirmActionModal } from './ConfirmActionModal';
import { UserAvatar } from './UserAvatar';

interface AdminPanelProps {
  currentUserId: string;
  profilesMap: Record<string, ProfileInfo>;
  allVideos: VideoItem[];
  onRefresh: () => void;
  onSelectChannel: (channelId: string, channelName: string) => void;
  onToggleVerified: (targetUserId: string, nextVerified: boolean) => Promise<void>;
  onDeleteChannel: (targetUserId: string) => Promise<void>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUserId,
  profilesMap,
  allVideos,
  onRefresh,
  onSelectChannel,
  onToggleVerified,
  onDeleteChannel,
}) => {
  const [search, setSearch] = useState('');
  const [busyVerifyId, setBusyVerifyId] = useState<string | null>(null);
  const [channelToDelete, setChannelToDelete] = useState<ProfileInfo | null>(null);
  const [deleting, setDeleting] = useState(false);

  const videoCountByUser = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const v of allVideos) {
      counts[v.authorId] = (counts[v.authorId] || 0) + 1;
    }
    return counts;
  }, [allVideos]);

  const allProfiles = useMemo(() => {
    return Object.values(profilesMap).sort((a, b) => {
      if (a.isAdmin !== b.isAdmin) return a.isAdmin ? -1 : 1;
      if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
      return a.displayName.localeCompare(b.displayName, 'es');
    });
  }, [profilesMap]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allProfiles;
    return allProfiles.filter(
      (p) =>
        p.displayName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
    );
  }, [allProfiles, search]);

  const verifiedCount = useMemo(
    () => allProfiles.filter((p) => p.isVerified).length,
    [allProfiles]
  );

  const handleToggle = async (profile: ProfileInfo) => {
    setBusyVerifyId(profile.id);
    try {
      await onToggleVerified(profile.id, !profile.isVerified);
    } finally {
      setBusyVerifyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!channelToDelete) return;
    setDeleting(true);
    try {
      await onDeleteChannel(channelToDelete.id);
      setChannelToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto">
      <section className="rg-card overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#ffcc00] border-b border-[#e0a800] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#1a1a1a]">
            <Shield className="w-5 h-5 shrink-0" />
            <div>
              <h1 className="text-[16px] font-bold leading-tight">Panel de Administración</h1>
              <p className="text-[11px] text-[#3a2c00]">
                Gestiona insignias de verificación y modera canales registrados en Supabase
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="rg-classic-btn px-3 py-1.5 text-[12px] font-medium rounded-[2px] flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#555]" />
            Actualizar lista
          </button>
        </div>

        {/* Summary Metrics & Search */}
        <div className="px-5 py-3.5 border-b border-[#e2e2e2] bg-[#fafafa] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#555] tabular-nums">
            <span>
              Canales registrados: <strong className="text-[#222]">{allProfiles.length}</strong>
            </span>
            <span>
              Verificados: <strong className="text-[#222]">{verifiedCount}</strong>
            </span>
            <span>
              Videos totales: <strong className="text-[#222]">{allVideos.length}</strong>
            </span>
          </div>

          <div className="relative w-full sm:w-[300px]">
            <Search className="w-3.5 h-3.5 text-[#767676] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar canal por nombre o ID..."
              aria-label="Buscar canal"
              className="w-full h-[30px] pl-8 pr-2.5 text-[12.5px] bg-white border border-[#ccc] rounded-[2px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] focus:outline-none focus:border-[#1c62b9]"
            />
          </div>
        </div>

        {/* Channels Table */}
        <div className="overflow-x-auto">
          {filteredProfiles.length === 0 ? (
            <div className="px-5 py-12 text-center text-[13px] text-[#767676]">
              {search.trim()
                ? `No se encontraron canales que coincidan con "${search.trim()}".`
                : 'No hay canales registrados todavía.'}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f4f4f4] border-b border-[#e2e2e2] text-[11px] font-bold text-[#555] uppercase tracking-[0.02em]">
                  <th className="py-2.5 px-4">Canal</th>
                  <th className="py-2.5 px-3 text-center">Videos</th>
                  <th className="py-2.5 px-3">Verificado</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee] text-[12.5px]">
                {filteredProfiles.map((profile) => {
                  const isSelf = profile.id === currentUserId;
                  const count = videoCountByUser[profile.id] || 0;
                  const busy = busyVerifyId === profile.id;

                  return (
                    <tr key={profile.id} className="hover:bg-[#fffdf0] transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-[210px]">
                          <UserAvatar
                            name={profile.displayName}
                            avatarUrl={profile.avatarUrl}
                            sizeClass="w-8 h-8"
                            textClass="text-[11px]"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onSelectChannel(profile.id, profile.displayName)}
                              className="inline-flex items-center gap-1.5 font-bold text-[#167ac6] hover:underline text-left max-w-full"
                            >
                              <span className="truncate">{profile.displayName}</span>
                              <ChannelBadges
                                isVerified={profile.isVerified}
                                isAdmin={profile.isAdmin}
                                size="sm"
                              />
                            </button>
                            <div className="text-[10.5px] text-[#767676] font-mono truncate max-w-[240px]">
                              {profile.id}
                              {isSelf ? ' · (Tú)' : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-center text-[#444] font-medium tabular-nums">
                        {count}
                      </td>

                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggle(profile)}
                          disabled={busy}
                          aria-pressed={profile.isVerified}
                          className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] border text-[11px] font-bold transition-colors disabled:opacity-60 ${
                            profile.isVerified
                              ? 'bg-[#e8f5e9] border-[#2b9e38] text-[#1f6f29] hover:bg-[#d7eed9]'
                              : 'bg-[#f8f8f8] border-[#ccc] text-[#555] hover:bg-[#ececec]'
                          }`}
                        >
                          <span
                            className={`relative inline-flex w-[26px] h-[14px] rounded-full transition-colors ${
                              profile.isVerified ? 'bg-[#2b9e38]' : 'bg-[#bbb]'
                            }`}
                          >
                            <span
                              className={`absolute top-[2px] w-[10px] h-[10px] rounded-full bg-white shadow transition-transform ${
                                profile.isVerified ? 'left-[14px]' : 'left-[2px]'
                              }`}
                            />
                          </span>
                          <span className="flex items-center gap-1 whitespace-nowrap">
                            {profile.isVerified && <Check className="w-3 h-3" />}
                            {busy
                              ? 'Guardando...'
                              : profile.isVerified
                              ? 'Verificado'
                              : 'Sin verificar'}
                          </span>
                        </button>
                      </td>

                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        {isSelf ? (
                          <span className="text-[11px] text-[#767676] italic">
                            Tu cuenta activa
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setChannelToDelete(profile)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#c92a2a] hover:bg-[#b02525] border border-[#a61e1e] text-white text-[11px] font-bold rounded-[2px] transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            Eliminar canal
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <ConfirmActionModal
        isOpen={Boolean(channelToDelete)}
        title="Eliminar canal permanentemente"
        message={
          channelToDelete
            ? `¿Seguro que deseas eliminar el canal "${channelToDelete.displayName}" junto con sus ${
                videoCountByUser[channelToDelete.id] || 0
              } video(s), comentarios y suscripciones? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar canal"
        busy={deleting}
        onCancel={() => setChannelToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
