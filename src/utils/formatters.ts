export function formatViews(count: number): string {
  return count.toLocaleString('es-ES');
}

export function formatSubscribers(count: number): string {
  if (count >= 1_000_000) {
    const val = (count / 1_000_000).toFixed(count % 1_000_000 === 0 ? 0 : 1);
    return `${val.replace('.', ',')} M`;
  }
  if (count >= 1_000) {
    const val = Math.floor(count / 1_000);
    return `${val} K`;
  }
  return count.toLocaleString('es-ES');
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map((p) => parseInt(p, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 60;
}

export function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'RG';
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}
