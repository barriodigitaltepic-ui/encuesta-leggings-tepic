
-- ENCUESTA LEGGINGS TEPIC
-- Tabla independiente para registrar respuestas.

create table if not exists public.encuesta_leggings (
    id bigint generated always as identity primary key,
    respuestas jsonb not null,
    contacto text,
    created_at timestamptz not null default now()
);

alter table public.encuesta_leggings enable row level security;

-- Permitir que las clientas registren respuestas.
create policy "Permitir insertar encuestas"
on public.encuesta_leggings
for insert
to anon
with check (
    jsonb_typeof(respuestas) = 'object'
);

-- No se permite consultar ni modificar respuestas desde el navegador.
-- Las respuestas se revisan desde el panel de Supabase.

grant insert on public.encuesta_leggings to anon;
grant usage, select on sequence public.encuesta_leggings_id_seq to anon;
