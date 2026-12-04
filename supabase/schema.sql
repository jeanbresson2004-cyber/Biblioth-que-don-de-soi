-- À exécuter dans Supabase : SQL Editor > New query > Run

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  author text,
  category text,
  summary text,
  cover_url text,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.books enable row level security;

-- Tout le monde peut consulter le catalogue
create policy "lecture publique" on public.books
  for select using (true);

-- Seul l'utilisateur connecté (le compte administrateur) peut écrire.
-- Désactivez les inscriptions publiques (Authentication > Providers > Email > "Allow new users to sign up")
-- pour que ce compte soit le seul à exister.
create policy "ecriture admin" on public.books
  for all to authenticated
  using (true) with check (true);
