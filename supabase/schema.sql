-- ============================================================================
-- R&G Media - Esquema SQL COMPLETO e IDEMPOTENTE para Supabase
-- Puedes ejecutar este script completo aunque ya hayas corrido una versión
-- anterior: no falla por políticas existentes y recarga el caché de la API.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABLA: profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Usuario R&G',
  description text not null default '',
  avatar_url text,
  avatar_color text not null default '#ffcc00',
  is_admin boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists display_name text not null default 'Usuario R&G';
alter table public.profiles
  add column if not exists description text not null default '';
alter table public.profiles
  add column if not exists avatar_url text;
alter table public.profiles
  add column if not exists avatar_color text not null default '#ffcc00';
alter table public.profiles
  add column if not exists is_admin boolean not null default false;
alter table public.profiles
  add column if not exists is_verified boolean not null default false;
alter table public.profiles
  add column if not exists created_at timestamptz not null default now();

-- ----------------------------------------------------------------------------
-- 2. TABLA: videos
-- ----------------------------------------------------------------------------
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'Creador R&G',
  title text not null,
  description text default '',
  category text not null default 'Entretenimiento',
  duration text not null default '0:30',
  duration_seconds integer not null default 30,
  video_url text not null,
  thumbnail_url text,
  accent_color text default '#e0a800',
  views bigint not null default 0,
  likes_count integer not null default 0,
  dislikes_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.videos
  add column if not exists author_name text not null default 'Creador R&G';
alter table public.videos
  add column if not exists description text default '';
alter table public.videos
  add column if not exists category text not null default 'Entretenimiento';
alter table public.videos
  add column if not exists duration text not null default '0:30';
alter table public.videos
  add column if not exists duration_seconds integer not null default 30;
alter table public.videos
  add column if not exists thumbnail_url text;
alter table public.videos
  add column if not exists accent_color text default '#e0a800';
alter table public.videos
  add column if not exists views bigint not null default 0;
alter table public.videos
  add column if not exists likes_count integer not null default 0;
alter table public.videos
  add column if not exists dislikes_count integer not null default 0;
alter table public.videos
  add column if not exists created_at timestamptz not null default now();

-- ----------------------------------------------------------------------------
-- 3. TABLA: video_reactions (Me gusta / No me gusta)
-- ----------------------------------------------------------------------------
create table if not exists public.video_reactions (
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null check (reaction in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  primary key (video_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 4. TABLA: comments
-- ----------------------------------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'Usuario R&G',
  body text not null,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. TABLA: subscriptions (Suscripciones reales entre usuarios y canales)
-- ----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  subscriber_id uuid not null references auth.users(id) on delete cascade,
  channel_id uuid not null references auth.users(id) on delete cascade,
  channel_name text not null default 'Canal R&G',
  created_at timestamptz not null default now(),
  primary key (subscriber_id, channel_id)
);

-- Índices para consultas rápidas
create index if not exists idx_videos_created_at on public.videos(created_at desc);
create index if not exists idx_videos_category on public.videos(category);
create index if not exists idx_videos_user_id on public.videos(user_id);
create index if not exists idx_comments_video_id on public.comments(video_id, created_at desc);
create index if not exists idx_subscriptions_subscriber on public.subscriptions(subscriber_id);
create index if not exists idx_subscriptions_channel on public.subscriptions(channel_id);

-- ----------------------------------------------------------------------------
-- 6. FUNCIONES Y TRIGGERS
-- ----------------------------------------------------------------------------

-- Sincronizar likes_count y dislikes_count automáticamente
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

-- Incrementar vistas de forma segura (usable por anónimos y autenticados)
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

-- Contar suscriptores reales de un canal sin exponer quién sigue a quién
create or replace function public.get_channel_subscriber_count(target_channel_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  select count(*)::int
  from public.subscriptions
  where channel_id = target_channel_id;
$$;

grant execute on function public.get_channel_subscriber_count(uuid) to anon, authenticated;

-- Crear perfil automáticamente al registrarse un usuario nuevo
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

-- Verificar si el usuario autenticado actual es Administrador
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_admin = true
  );
$$;

grant execute on function public.is_current_user_admin() to anon, authenticated;

-- Evitar que usuarios normales se asignen is_admin o is_verified a sí mismos
create or replace function public.protect_profile_roles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_current_user_admin() then
    if tg_op = 'INSERT' then
      new.is_admin := false;
      new.is_verified := false;
    elsif tg_op = 'UPDATE' then
      if new.is_admin is distinct from old.is_admin then
        new.is_admin := old.is_admin;
      end if;
      if new.is_verified is distinct from old.is_verified then
        new.is_verified := old.is_verified;
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_roles on public.profiles;
create trigger trg_protect_profile_roles
before insert or update on public.profiles
for each row execute function public.protect_profile_roles();

-- RPC Admin: dar o quitar insignia de Verificado
create or replace function public.admin_set_verified(target_user_id uuid, verified boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_current_user_admin() then
    raise exception 'Acceso denegado: solo un administrador puede cambiar el estado verificado.';
  end if;

  update public.profiles
  set is_verified = verified
  where id = target_user_id;

  return verified;
end;
$$;

grant execute on function public.admin_set_verified(uuid, boolean) to authenticated;

-- RPC Admin: eliminar un canal y todos sus videos/datos asociados
create or replace function public.admin_delete_channel(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_current_user_admin() then
    raise exception 'Acceso denegado: solo un administrador puede eliminar canales.';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'No puedes eliminar tu propia cuenta de administrador desde el panel.';
  end if;

  delete from public.videos where user_id = target_user_id;
  delete from public.comments where user_id = target_user_id;
  delete from public.video_reactions where user_id = target_user_id;
  delete from public.subscriptions
    where channel_id = target_user_id or subscriber_id = target_user_id;
  delete from public.profiles where id = target_user_id;

  begin
    delete from auth.users where id = target_user_id;
  exception when insufficient_privilege then
    null;
  end;
end;
$$;

grant execute on function public.admin_delete_channel(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 7. PERMISOS Y ROW LEVEL SECURITY (RLS) — SEGUROS PARA RE-EJECUTAR
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.videos, public.comments to anon, authenticated;
grant insert, update, delete on public.profiles, public.videos, public.video_reactions, public.comments, public.subscriptions to authenticated;
grant select on public.video_reactions, public.subscriptions to authenticated;

alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.video_reactions enable row level security;
alter table public.comments enable row level security;
alter table public.subscriptions enable row level security;

-- Perfiles
drop policy if exists "Perfiles públicos de lectura" on public.profiles;
create policy "Perfiles públicos de lectura"
  on public.profiles for select using (true);

drop policy if exists "Usuario crea su propio perfil" on public.profiles;
create policy "Usuario crea su propio perfil"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Usuario edita su propio perfil" on public.profiles;
create policy "Usuario edita su propio perfil"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Videos
drop policy if exists "Videos públicos de lectura" on public.videos;
create policy "Videos públicos de lectura"
  on public.videos for select using (true);

drop policy if exists "Usuarios autenticados suben sus videos" on public.videos;
create policy "Usuarios autenticados suben sus videos"
  on public.videos for insert with check (auth.uid() = user_id);

drop policy if exists "Autor edita su video" on public.videos;
create policy "Autor edita su video"
  on public.videos for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Autor elimina su video" on public.videos;
create policy "Autor elimina su video"
  on public.videos for delete using (auth.uid() = user_id or public.is_current_user_admin());

-- Reacciones
drop policy if exists "Usuario lee sus propias reacciones" on public.video_reactions;
create policy "Usuario lee sus propias reacciones"
  on public.video_reactions for select using (auth.uid() = user_id);

drop policy if exists "Usuario crea su reacción" on public.video_reactions;
create policy "Usuario crea su reacción"
  on public.video_reactions for insert with check (auth.uid() = user_id);

drop policy if exists "Usuario actualiza su reacción" on public.video_reactions;
create policy "Usuario actualiza su reacción"
  on public.video_reactions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Usuario elimina su reacción" on public.video_reactions;
create policy "Usuario elimina su reacción"
  on public.video_reactions for delete using (auth.uid() = user_id);

-- Comentarios
drop policy if exists "Comentarios públicos de lectura" on public.comments;
create policy "Comentarios públicos de lectura"
  on public.comments for select using (true);

drop policy if exists "Usuarios autenticados comentan" on public.comments;
create policy "Usuarios autenticados comentan"
  on public.comments for insert with check (auth.uid() = user_id);

drop policy if exists "Autor elimina su comentario" on public.comments;
create policy "Autor elimina su comentario"
  on public.comments for delete using (auth.uid() = user_id);

-- Suscripciones
drop policy if exists "Usuario lee sus suscripciones" on public.subscriptions;
create policy "Usuario lee sus suscripciones"
  on public.subscriptions for select using (auth.uid() = subscriber_id);

drop policy if exists "Usuario crea su suscripción" on public.subscriptions;
create policy "Usuario crea su suscripción"
  on public.subscriptions for insert with check (auth.uid() = subscriber_id);

drop policy if exists "Usuario elimina su suscripción" on public.subscriptions;
create policy "Usuario elimina su suscripción"
  on public.subscriptions for delete using (auth.uid() = subscriber_id);

-- ----------------------------------------------------------------------------
-- 8. BUCKETS DE STORAGE ('videos' y 'thumbnails') + POLÍTICAS IDEMPOTENTES
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('videos', 'videos', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', true)
on conflict (id) do update set public = true;

drop policy if exists "Lectura pública de videos" on storage.objects;
create policy "Lectura pública de videos"
  on storage.objects for select using (bucket_id = 'videos');

drop policy if exists "Subida de videos en carpeta propia" on storage.objects;
create policy "Subida de videos en carpeta propia"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Borrado de videos propios" on storage.objects;
create policy "Borrado de videos propios"
  on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Lectura pública de miniaturas" on storage.objects;
create policy "Lectura pública de miniaturas"
  on storage.objects for select using (bucket_id = 'thumbnails');

drop policy if exists "Subida de miniaturas en carpeta propia" on storage.objects;
create policy "Subida de miniaturas en carpeta propia"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Borrado de miniaturas propias" on storage.objects;
create policy "Borrado de miniaturas propias"
  on storage.objects for delete to authenticated
  using (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);

-- ----------------------------------------------------------------------------
-- 9. RECARGAR CACHÉ DE POSTGREST / API DE SUPABASE
-- ----------------------------------------------------------------------------
notify pgrst, 'reload schema';

-- ----------------------------------------------------------------------------
-- 10. ASIGNAR TU CUENTA COMO ADMINISTRADOR (ejecuta reemplazando el correo):
-- update public.profiles
-- set is_admin = true, is_verified = true
-- where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');
-- ----------------------------------------------------------------------------
