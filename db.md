-- =====================================================================
-- QUIZLET CLONE - SUPABASE SCHEMA (BẢN HOÀN CHỈNH ĐÃ FIX LỖI TRIGGER)
-- Cách dùng: Supabase Dashboard -> SQL Editor -> New query -> dán -> Run
-- =====================================================================

-- ---------- 0. DỌN DẸP TRIGGER & BẢNG CŨ (NẾU CÓ) ----------
drop trigger if exists on_auth_user_created on auth.users;

drop table if exists
public.reports,
public.study_sessions,
public.card_progress,
public.class_sets,
public.class_members,
public.classes,
public.cards,
public.study_sets,
public.profiles
cascade;

drop function if exists public.handle_new_user() cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.join_class(text) cascade;
drop function if exists public.is_teacher_of_student(uuid) cascade;
drop function if exists public.can_access_set_via_class(uuid) cascade;
drop function if exists public.is_class_member(uuid) cascade;
drop function if exists public.is_class_teacher(uuid) cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.get_my_role() cascade;

drop type if exists public.report_status cascade;
drop type if exists public.study_mode cascade;
drop type if exists public.set_visibility cascade;
drop type if exists public.user_role cascade;

-- ---------- 1. ENUM ----------
create type public.user_role as enum ('user', 'teacher', 'admin');
create type public.set_visibility as enum ('public', 'private', 'class');
create type public.study_mode as enum ('flashcards', 'learn', 'test', 'match');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

-- ---------- 2. BẢNG ----------

-- Hồ sơ người dùng (1-1 với auth.users của Supabase)
create table public.profiles (
id uuid primary key references auth.users(id) on delete cascade,
username text not null unique,
display_name text not null,
avatar_url text,
role public.user_role not null default 'user',
created_at timestamptz not null default now(),
updated_at timestamptz not null default now()
);

-- Bộ thẻ (study set)
create table public.study_sets (
id uuid primary key default gen_random_uuid(),
owner_id uuid not null references public.profiles(id) on delete cascade,
title text not null check (char_length(title) between 1 and 200),
description text,
term_lang text, -- ví dụ: 'en'
def_lang text, -- ví dụ: 'vi'
visibility public.set_visibility not null default 'private',
is_hidden boolean not null default false, -- admin ẩn khi vi phạm
search_vector tsvector generated always as (
to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
) stored,
created_at timestamptz not null default now(),
updated_at timestamptz not null default now()
);

-- Thẻ (term / definition)
create table public.cards (
id uuid primary key default gen_random_uuid(),
set_id uuid not null references public.study_sets(id) on delete cascade,
term text not null,
definition text not null,
image_url text,
position integer not null default 0,
created_at timestamptz not null default now()
);

-- Lớp học do giáo viên tạo
create table public.classes (
id uuid primary key default gen_random_uuid(),
teacher_id uuid not null references public.profiles(id) on delete cascade,
name text not null,
description text,
join_code text not null unique default upper(substr(md5(random()::text), 1, 6)),
created_at timestamptz not null default now()
);

-- Thành viên lớp
create table public.class_members (
class_id uuid not null references public.classes(id) on delete cascade,
user_id uuid not null references public.profiles(id) on delete cascade,
joined_at timestamptz not null default now(),
primary key (class_id, user_id)
);

-- Bộ thẻ được giao cho lớp
create table public.class_sets (
class_id uuid not null references public.classes(id) on delete cascade,
set_id uuid not null references public.study_sets(id) on delete cascade,
assigned_at timestamptz not null default now(),
due_date timestamptz,
primary key (class_id, set_id)
);

-- Tiến độ từng thẻ (cho chế độ Learn, lặp lại ngắt quãng)
create table public.card_progress (
user_id uuid not null references public.profiles(id) on delete cascade,
card_id uuid not null references public.cards(id) on delete cascade,
box smallint not null default 0 check (box between 0 and 5),
correct_count integer not null default 0,
wrong_count integer not null default 0,
last_reviewed_at timestamptz,
next_review_at timestamptz,
primary key (user_id, card_id)
);

-- Lịch sử mỗi lần học / làm bài
create table public.study_sessions (
id uuid primary key default gen_random_uuid(),
user_id uuid not null references public.profiles(id) on delete cascade,
set_id uuid not null references public.study_sets(id) on delete cascade,
mode public.study_mode not null,
score integer,
total integer,
duration_seconds integer,
created_at timestamptz not null default now()
);

-- Báo cáo vi phạm
create table public.reports (
id uuid primary key default gen_random_uuid(),
reporter_id uuid not null references public.profiles(id) on delete cascade,
set_id uuid not null references public.study_sets(id) on delete cascade,
reason text not null,
status public.report_status not null default 'open',
resolved_by uuid references public.profiles(id),
resolved_at timestamptz,
created_at timestamptz not null default now()
);

-- ---------- 3. INDEX ----------
create index idx_study_sets_owner on public.study_sets(owner_id);
create index idx_study_sets_visibility on public.study_sets(visibility) where not is_hidden;
create index idx_study_sets_search on public.study_sets using gin(search_vector);
create index idx_cards_set on public.cards(set_id, position);
create index idx_class_members_user on public.class_members(user_id);
create index idx_class_sets_set on public.class_sets(set_id);
create index idx_progress_due on public.card_progress(user_id, next_review_at);
create index idx_sessions_user on public.study_sessions(user_id, created_at desc);
create index idx_sessions_set on public.study_sessions(set_id);
create index idx_reports_status on public.reports(status);

-- ---------- 4. HÀM HỖ TRỢ (security definer để tránh đệ quy RLS) ----------
create or replace function public.get_my_role()
returns public.user_role
language sql stable security definer set search_path = public as $$
select role from public.profiles where id = auth.uid()

$$
;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as
$$

select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')

$$
;

create or replace function public.is_class_teacher(p_class_id uuid)
returns boolean
language sql stable security definer set search_path = public as
$$

select exists (select 1 from public.classes where id = p_class_id and teacher_id = auth.uid())

$$
;

create or replace function public.is_class_member(p_class_id uuid)
returns boolean
language sql stable security definer set search_path = public as
$$

select exists (select 1 from public.class_members where class_id = p_class_id and user_id = auth.uid())

$$
;

create or replace function public.can_access_set_via_class(p_set_id uuid)
returns boolean
language sql stable security definer set search_path = public as
$$

select exists (
select 1 from public.class_sets cs
where cs.set_id = p_set_id
and (public.is_class_member(cs.class_id) or public.is_class_teacher(cs.class_id))
)

$$
;

create or replace function public.is_teacher_of_student(p_student uuid)
returns boolean
language sql stable security definer set search_path = public as
$$

select exists (
select 1 from public.class_members cm
join public.classes c on c.id = cm.class_id
where cm.user_id = p_student and c.teacher_id = auth.uid()
)

$$
;

-- Học sinh tham gia lớp bằng mã
create or replace function public.join_class(p_code text)
returns uuid
language plpgsql security definer set search_path = public as
$$

declare
v_class uuid;
begin
select id into v_class from public.classes where join_code = upper(trim(p_code));
if v_class is null then
raise exception 'Mã lớp không hợp lệ';
end if;
insert into public.class_members(class_id, user_id)
values (v_class, auth.uid())
on conflict do nothing;
return v_class;
end $$;

-- ---------- 5. TRIGGER ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger trg_profiles_updated before update on public.profiles
for each row execute function public.set_updated_at();

create trigger trg_study_sets_updated before update on public.study_sets
for each row execute function public.set_updated_at();

-- Tự tạo profile khi có user mới đăng ký (không cho tự chọn admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
insert into public.profiles (id, username, display_name, avatar_url, role)
values (
new.id,
coalesce(new.raw_user_meta_data->>'username',
split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)),
coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
new.raw_user_meta_data->>'avatar_url',
case when new.raw_user_meta_data->>'role' = 'teacher'
then 'teacher'::public.user_role else 'user'::public.user_role end
);
return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- 6. ROW LEVEL SECURITY (RLS) ----------
alter table public.profiles enable row level security;
alter table public.study_sets enable row level security;
alter table public.cards enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.class_sets enable row level security;
alter table public.card_progress enable row level security;
alter table public.study_sessions enable row level security;
alter table public.reports enable row level security;

-- profiles
create policy "profiles_select_all" on public.profiles
for select using (true);
create policy "profiles_update_own" on public.profiles
for update using (id = auth.uid())
with check (id = auth.uid() and role = public.get_my_role());
create policy "profiles_update_admin" on public.profiles
for update using (public.is_admin());

-- study_sets
create policy "sets_select" on public.study_sets
for select using (
owner_id = auth.uid()
or public.is_admin()
or (not is_hidden and (
visibility = 'public'
or (visibility = 'class' and public.can_access_set_via_class(id))
))
);
create policy "sets_insert" on public.study_sets
for insert with check (owner_id = auth.uid());
create policy "sets_update" on public.study_sets
for update using (owner_id = auth.uid() or public.is_admin());
create policy "sets_delete" on public.study_sets
for delete using (owner_id = auth.uid() or public.is_admin());

-- cards (kế thừa quyền xem từ study_sets)
create policy "cards_select" on public.cards
for select using (exists (select 1 from public.study_sets s where s.id = set_id));
create policy "cards_write" on public.cards
for all using (
exists (select 1 from public.study_sets s
where s.id = set_id and (s.owner_id = auth.uid() or public.is_admin()))
)
with check (
exists (select 1 from public.study_sets s
where s.id = set_id and (s.owner_id = auth.uid() or public.is_admin()))
);

-- classes
create policy "classes_select" on public.classes
for select using (teacher_id = auth.uid() or public.is_class_member(id) or public.is_admin());
create policy "classes_insert" on public.classes
for insert with check (
teacher_id = auth.uid() and public.get_my_role() in ('teacher', 'admin')
);
create policy "classes_update" on public.classes
for update using (teacher_id = auth.uid() or public.is_admin());
create policy "classes_delete" on public.classes
for delete using (teacher_id = auth.uid() or public.is_admin());

-- class_members (tham gia lớp qua hàm join_class)
create policy "members_select" on public.class_members
for select using (user_id = auth.uid() or public.is_class_teacher(class_id));
create policy "members_delete" on public.class_members
for delete using (user_id = auth.uid() or public.is_class_teacher(class_id));

-- class_sets
create policy "class_sets_select" on public.class_sets
for select using (public.is_class_member(class_id) or public.is_class_teacher(class_id));
create policy "class_sets_insert" on public.class_sets
for insert with check (
public.is_class_teacher(class_id)
and exists (select 1 from public.study_sets s where s.id = set_id)
);
create policy "class_sets_update" on public.class_sets
for update using (public.is_class_teacher(class_id));
create policy "class_sets_delete" on public.class_sets
for delete using (public.is_class_teacher(class_id));

-- card_progress: chỉ chủ sở hữu
create policy "progress_own" on public.card_progress
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- study_sessions: chủ sở hữu + giáo viên của học sinh đó xem được
create policy "sessions_select" on public.study_sessions
for select using (
user_id = auth.uid() or public.is_teacher_of_student(user_id) or public.is_admin()
);
create policy "sessions_insert" on public.study_sessions
for insert with check (user_id = auth.uid());

-- reports
create policy "reports_insert" on public.reports
for insert with check (reporter_id = auth.uid());
create policy "reports_select" on public.reports
for select using (reporter_id = auth.uid() or public.is_admin());
create policy "reports_update_admin" on public.reports
for update using (public.is_admin());

-- ---------- 7. TẠO TÀI KHOẢN ADMIN ĐẦU TIÊN ----------
-- Sau khi đăng ký 1 tài khoản trên ứng dụng, chạy lệnh dưới đây (thay email của bạn):
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'ban@example.com');
