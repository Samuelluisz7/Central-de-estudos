-- Formative assessments for the Central de Estudos.
-- Apply only to the dedicated Central de Estudos Supabase project.
create table if not exists public.learning_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_checkpoint_id text not null,
  session_id text,
  subject_id text,
  subject_name text,
  topic_id text,
  topic_title text,
  stage text,
  question text not null check (char_length(btrim(question)) between 1 and 1600),
  student_answer text not null check (char_length(btrim(student_answer)) between 1 and 4000),
  confidence_code text not null check (confidence_code in ('C', 'D', 'CH')),
  self_assessment text not null check (self_assessment in ('understood', 'partial', 'blocked')),
  source_context jsonb not null default '{}'::jsonb,
  evaluation jsonb not null,
  evaluation_model text not null,
  created_at timestamptz not null default now(),
  evaluated_at timestamptz not null default now(),
  unique (user_id, source_checkpoint_id)
);

create index if not exists learning_assessments_user_created_idx
  on public.learning_assessments (user_id, created_at desc);

create index if not exists learning_assessments_user_topic_idx
  on public.learning_assessments (user_id, subject_id, topic_id);

alter table public.learning_assessments enable row level security;

drop policy if exists "Users read their own learning assessments" on public.learning_assessments;
create policy "Users read their own learning assessments"
  on public.learning_assessments for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users create their own learning assessments" on public.learning_assessments;
create policy "Users create their own learning assessments"
  on public.learning_assessments for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update their own learning assessments" on public.learning_assessments;
create policy "Users update their own learning assessments"
  on public.learning_assessments for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete their own learning assessments" on public.learning_assessments;
create policy "Users delete their own learning assessments"
  on public.learning_assessments for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.learning_assessments to authenticated;
