-- ============================================================================
-- R&G Media - Esquema SQL completo para Supabase (Tablas, Triggers, RPC, RLS)
-- Ejecuta todo este script en el SQL Editor de tu proyecto Supabase.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tabla de perfiles de usuario (enlazada a auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  avatar_color text not null default '#ffcc00',
  created_at timestamptz not null default now()
);

-- 2. Tabla de videos
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  title text not null check (char_length(title) between 1 and 140),
  description text default '',
  category text not null default 'Entretenimiento',
  duration text not null default '0:30',
  duration_seconds integer not null default 30 check (duration_seconds >= 0),
  video_url text not null,
  thumbnail_url text,
  accent_color text default '#e0a800',
  views bigint not null default 0 check (views >= 0),
  likes_count integer not null default 0 check (likes_count >= 0),
  dislikes_count integer not null default 0 check (dislikes_count >= 0),
  created_at timestamptz not null default now()
);

-- 3. Tabla de reacciones (Me gusta / No me gusta) — 1 voto por usuario por video
create table if not exists public.video_reactions (
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null check (reaction in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  primary key (video_id, user_id)
);

-- 4. Tabla de comentarios
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  body text not null check (char_length(body) between 1 and 1000),
  likes_count integer not null default 0 check (likes_count >= 0),
  created_at timestamptz not null default now()
);

-- Índices para consultas rápidas
create index if not exists idx_videos_created_at on public.videos(created_at desc);
create index if not exists idx_videos_category on public.videos(category);
create index if not exists idx_comments_video_id on public.comments(video_id, created_at desc);

-- 5. Trigger para recalcular likes_count y dislikes_count automáticamente
create or replace function public.sync_video_reaction_counts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  v_id := coalesce(new.video_id, old.video_id);
  update public.videos
  set
    likes_count = (
      select count(*)::int from public.video_reactions
      where video_id = v_id and reaction = 'like'
    ),
    dislikes_count = (
      select count(*)::int from public.video_reactions
      where video_id = v_id and reaction = 'dislike'
    )
  where id = v_id;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_sync_video_reactions on public.video_reactions;
create trigger trg_sync_video_reactions
after insert or update or delete on public.video_reactions
for each row execute function public.sync_video_reaction_counts();

-- 6. Función segura para incrementar vistas sin dar permiso UPDATE general
create or replace function public.increment_video_views(target_video_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_views bigint;
begin
  update public.videos
  set views = views + 1
  where id = target_video_id
  returning views into new_views;
  return new_views;
end;
$$;

grant execute on function public.increment_video_views(uuid) to anon, authenticated;

-- 7. Trigger opcional para crear perfil automático al registrarse
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Usuario R&G'), 60)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 8. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.video_reactions enable row level security;
alter table public.comments enable row level security;

-- Perfiles
create policy "Perfiles públicos de lectura"
  on public.profiles for select using (true);
create policy "Usuario crea su propio perfil"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Usuario edita su propio perfil"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Videos
create policy "Videos públicos de lectura"
  on public.videos for select using (true);
create policy "Usuarios autenticados suben sus videos"
  on public.videos for insert with check (auth.uid() = user_id);
create policy "Autor edita su video"
  on public.videos for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Autor elimina su video"
  on public.videos for delete using (auth.uid() = user_id);

-- Reacciones
create policy "Usuario lee sus propias reacciones"
  on public.video_reactions for select using (auth.uid() = user_id);
create policy "Usuario crea su reacción"
  on public.video_reactions for insert with check (auth.uid() = user_id);
create policy "Usuario actualiza su reacción"
  on public.video_reactions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Usuario elimina su reacción"
  on public.video_reactions for delete using (auth.uid() = user_id);

-- Comentarios
create policy "Comentarios públicos de lectura"
  on public.comments for select using (true);
create policy "Usuarios autenticados comentan"
  on public.comments for insert with check (auth.uid() = user_id);
create policy "Autor elimina su comentario"
  on public.comments for delete using (auth.uid() = user_id);

-- 9. Buckets de Storage ('videos' y 'thumbnails') + Políticas de acceso
insert into storage.buckets (id, name, public)
values ('videos', 'videos', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', true)
on conflict (id) do update set public = true;

create policy "Lectura pública de videos"
  on storage.objects for select using (bucket_id = 'videos');
create policy "Subida de videos en carpeta propia"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Borrado de videos propios"
  on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Lectura pública de miniaturas"
  on storage.objects for select using (bucket_id = 'thumbnails');
create policy "Subida de miniaturas en carpeta propia"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Borrado de miniaturas propias"
  on storage.objects for delete to authenticated
  using (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);
