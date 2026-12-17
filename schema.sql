-- TashrifPro | Supabase SQL Editor'da BIR MARTA ishga tushiring.
-- Ko'p tashkilotli, RLS bilan ajratilgan, haqiqiy tranzaksiyali MVP.
create table if not exists public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 3 and 120),
 created_at timestamptz not null default now()
);

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 org_id uuid not null references public.organizations(id) on delete cascade,
 full_name text not null check (char_length(trim(full_name)) between 2 and 120),
 role text not null check (role in ('admin','reception','security','viewer')),
 created_at timestamptz not null default now()
);
create index if not exists profiles_org_idx on public.profiles(org_id);

create table if not exists public.visitors (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 full_name text not null check (char_length(trim(full_name)) between 2 and 120),
 phone text check (phone is null or char_length(phone) <= 40),
 company text check (company is null or char_length(company) <= 150),
 notes text check (notes is null or char_length(notes) <= 1000),
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 unique(org_id, id)
);
create index if not exists visitors_org_name_idx on public.visitors(org_id, full_name);

create table if not exists public.visits (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 visitor_id uuid not null,
 host_name text not null check (char_length(trim(host_name)) between 2 and 120),
 purpose text not null check (char_length(trim(purpose)) between 2 and 200),
 notes text check (notes is null or char_length(notes) <= 1000),
 status text not null default 'in' check (status in ('in','out')),
 checked_in_at timestamptz not null default now(),
 checked_out_at timestamptz,
 created_by uuid references auth.users(id) on delete set null,
 checked_out_by uuid references auth.users(id) on delete set null,
 foreign key(org_id, visitor_id) references public.visitors(org_id, id),
 check (status = 'in' and checked_out_at is null or status = 'out' and checked_out_at is not null and checked_out_at >= checked_in_at)
);
create index if not exists visits_org_date_idx on public.visits(org_id, checked_in_at desc);
create unique index if not exists visits_one_active_idx on public.visits(visitor_id) where status = 'in';

create table if not exists public.invites (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 code text not null unique,
 role text not null check (role in ('reception','security','viewer')),
 expires_at timestamptz not null default (now() + interval '7 days'),
 used_by uuid references auth.users(id),
 used_at timestamptz,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
 id bigint generated always as identity primary key,
 org_id uuid not null references public.organizations(id) on delete cascade,
 actor_id uuid,
 action text not null,
 entity_id uuid,
 detail jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists audit_org_date_idx on public.audit_logs(org_id, created_at desc);

-- Xavfsizlik: bu yordamchi funksiyalar profiles jadvalidagi RLS rekursiyasini bartaraf qiladi.
create or replace function public.app_org_id() returns uuid
language sql stable security definer set search_path = '' as $$
 select p.org_id from public.profiles p where p.id = (select auth.uid()) limit 1;
$$;
create or replace function public.app_role() returns text
language sql stable security definer set search_path = '' as $$
 select p.role from public.profiles p where p.id = (select auth.uid()) limit 1;
$$;

-- Ro'yxatdan o'tgan foydalanuvchi faqat bir marta o'z tashkilotini ochadi.
create or replace function public.create_organization(p_name text, p_full_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
 if (select auth.uid()) is null then raise exception 'Login talab qilinadi'; end if;
 if exists(select 1 from public.profiles where id = (select auth.uid())) then raise exception 'Sizda tashkilot mavjud'; end if;
 if char_length(trim(coalesce(p_name,''))) not between 3 and 120 then raise exception 'Tashkilot nomi 3–120 belgi'; end if;
 if char_length(trim(coalesce(p_full_name,''))) not between 2 and 120 then raise exception 'Ism 2–120 belgi'; end if;
 insert into public.organizations(name) values(trim(p_name)) returning id into v_org;
 insert into public.profiles(id, org_id, full_name, role) values((select auth.uid()),v_org,trim(p_full_name),'admin');
 return v_org;
end $$;

create or replace function public.create_invite(p_role text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text; v_org uuid;
begin
 if coalesce(public.app_role(),'') <> 'admin' then raise exception 'Faqat administrator'; end if;
 if p_role not in ('reception','security','viewer') then raise exception 'Noto‘g‘ri rol'; end if;
 v_org := public.app_org_id();
 v_code := upper(substr(replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-',''),1,32));
 insert into public.invites(org_id, code, role, created_by) values(v_org, v_code, p_role, (select auth.uid()));
 return v_code;
end $$;

create or replace function public.join_organization(p_code text, p_full_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_inv public.invites%rowtype;
begin
 if (select auth.uid()) is null then raise exception 'Login talab qilinadi'; end if;
 if exists(select 1 from public.profiles where id=(select auth.uid())) then raise exception 'Siz allaqachon tashkilotga ulangansiz'; end if;
 if char_length(trim(coalesce(p_full_name,''))) not between 2 and 120 then raise exception 'Ism 2–120 belgi'; end if;
 select * into v_inv from public.invites
 where code=upper(trim(coalesce(p_code,''))) and used_at is null and expires_at > now()
 for update;
 if not found then raise exception 'Taklif kodi noto‘g‘ri, ishlatilgan yoki eskirgan'; end if;
 update public.invites set used_at=now(), used_by=(select auth.uid()) where id=v_inv.id;
 insert into public.profiles(id, org_id, full_name, role)
 values((select auth.uid()),v_inv.org_id,trim(p_full_name),v_inv.role);
 return v_inv.org_id;
end $$;

-- Check-in bitta tranzaksiyada: kerak bo'lsa visitor yaratiladi, so'ng tashrif qayd etiladi.
create or replace function public.check_in(
 p_visitor_id uuid, p_full_name text, p_phone text, p_company text,
 p_host_name text, p_purpose text, p_notes text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_visitor uuid; v_visit uuid;
begin
 if public.app_role() is null or public.app_role() not in ('admin','reception','security') then raise exception 'Bu amal uchun ruxsat yo‘q'; end if;
 v_org := public.app_org_id();
 if char_length(trim(coalesce(p_host_name,''))) not between 2 and 120 then raise exception 'Qabul qiluvchi ismini kiriting'; end if;
 if char_length(trim(coalesce(p_purpose,''))) not between 2 and 200 then raise exception 'Tashrif maqsadini kiriting'; end if;
 if char_length(coalesce(p_notes,'')) > 1000 then raise exception 'Izoh juda uzun'; end if;
 if p_visitor_id is null then
   if char_length(trim(coalesce(p_full_name,''))) not between 2 and 120 then raise exception 'Mehmon ismini kiriting'; end if;
   if char_length(coalesce(p_phone,'')) > 40 or char_length(coalesce(p_company,'')) > 150 then raise exception 'Kontakt ma’lumoti juda uzun'; end if;
   insert into public.visitors(org_id,full_name,phone,company,created_by)
   values(v_org,trim(p_full_name),nullif(trim(p_phone),''),nullif(trim(p_company),''),(select auth.uid()))
   returning id into v_visitor;
 else
   select id into v_visitor from public.visitors where id=p_visitor_id and org_id=v_org;
   if v_visitor is null then raise exception 'Mehmon topilmadi'; end if;
 end if;
 insert into public.visits(org_id,visitor_id,host_name,purpose,notes,created_by)
 values(v_org,v_visitor,trim(p_host_name),trim(p_purpose),nullif(trim(p_notes),''),(select auth.uid()))
 returning id into v_visit;
 return v_visit;
exception when unique_violation then
 raise exception 'Bu mehmonning faol tashrifi allaqachon mavjud';
end $$;

create or replace function public.check_out(p_visit_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
 if coalesce(public.app_role(),'') not in ('admin','reception','security') then raise exception 'Bu amal uchun ruxsat yo‘q'; end if;
 update public.visits set status='out', checked_out_at=now(), checked_out_by=(select auth.uid())
 where id=p_visit_id and org_id=public.app_org_id() and status='in';
 if not found then raise exception 'Faol tashrif topilmadi'; end if;
end $$;

-- Audit jurnali faqat trigger orqali yoziladi.
create or replace function public.log_visit_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if tg_op='INSERT' then
   insert into public.audit_logs(org_id,actor_id,action,entity_id,detail)
   values(new.org_id,new.created_by,'visit_check_in',new.id,jsonb_build_object('visitor_id',new.visitor_id));
 elsif tg_op='UPDATE' and old.status='in' and new.status='out' then
   insert into public.audit_logs(org_id,actor_id,action,entity_id,detail)
   values(new.org_id,new.checked_out_by,'visit_check_out',new.id,jsonb_build_object('visitor_id',new.visitor_id));
 end if;
 return new;
end $$;
drop trigger if exists trg_visit_audit on public.visits;
create trigger trg_visit_audit after insert or update on public.visits for each row execute function public.log_visit_change();

-- RLS doim YOQILGAN bo'lishi shart.
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.visitors enable row level security;
alter table public.visits enable row level security;
alter table public.invites enable row level security;
alter table public.audit_logs enable row level security;

create policy org_select on public.organizations for select to authenticated using (id=public.app_org_id());
create policy org_update on public.organizations for update to authenticated using (id=public.app_org_id() and public.app_role()='admin') with check (id=public.app_org_id() and public.app_role()='admin');
create policy profiles_select on public.profiles for select to authenticated using (org_id=public.app_org_id());
create policy visitors_select on public.visitors for select to authenticated using (org_id=public.app_org_id());
create policy visitors_insert on public.visitors for insert to authenticated with check (org_id=public.app_org_id() and public.app_role() in ('admin','reception'));
create policy visitors_update on public.visitors for update to authenticated using (org_id=public.app_org_id() and public.app_role() in ('admin','reception')) with check (org_id=public.app_org_id() and public.app_role() in ('admin','reception'));
create policy visits_select on public.visits for select to authenticated using (org_id=public.app_org_id());
create policy audit_select on public.audit_logs for select to authenticated using (org_id=public.app_org_id() and public.app_role()='admin');

-- SQL funksiyalar bundan mustasno: jadvallarga to'g'ridan-to'g'ri yozishni cheklash.
revoke all on public.organizations, public.profiles, public.visitors, public.visits, public.invites, public.audit_logs from anon, authenticated;
grant select on public.organizations, public.profiles, public.visitors, public.visits to authenticated;
grant update(name) on public.organizations to authenticated;
grant insert(org_id,full_name,phone,company,notes,created_by) on public.visitors to authenticated;
grant update(full_name,phone,company,notes) on public.visitors to authenticated;
grant select on public.audit_logs to authenticated;

revoke all on function public.app_org_id(), public.app_role(), public.create_organization(text,text), public.create_invite(text), public.join_organization(text,text), public.check_in(uuid,text,text,text,text,text,text), public.check_out(uuid) from public, anon;
grant execute on function public.app_org_id(), public.app_role(), public.create_organization(text,text), public.create_invite(text), public.join_organization(text,text), public.check_in(uuid,text,text,text,text,text,text), public.check_out(uuid) to authenticated;
