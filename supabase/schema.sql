-- EDUCOIN: tables, RLS, secure functions. Run once in Supabase SQL Editor.
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text not null default '',
 role text not null default 'student' check(role in('director','teacher','student','parent')),
 active boolean not null default true, xp int not null default 0 check(xp>=0), created_at timestamptz not null default now());
create table groups(id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 80), teacher_id uuid references profiles);
create table group_students(group_id uuid references groups on delete cascade, student_id uuid references profiles on delete cascade, primary key(group_id,student_id));
create table parent_students(parent_id uuid references profiles on delete cascade, student_id uuid references profiles on delete cascade, primary key(parent_id,student_id));
create table attendance(id bigint generated always as identity primary key, group_id uuid not null references groups, student_id uuid not null references profiles,
 teacher_id uuid not null references profiles, day date not null default current_date,
 status text not null check(status in('present','absent','late','excused')), unique(group_id,student_id,day));
create table xp_transactions(id bigint generated always as identity primary key, student_id uuid not null references profiles,
 actor_id uuid references profiles, amount int not null check(amount<>0), reason text not null, created_at timestamptz not null default now());
create table products(id uuid primary key default gen_random_uuid(), name text not null, price int not null check(price>0),
 stock int not null default 0 check(stock>=0), active boolean not null default true);
create table orders(id uuid primary key default gen_random_uuid(), student_id uuid not null references profiles, product_id uuid not null references products,
 price int not null, status text not null default 'pending' check(status in('pending','approved','rejected')), created_at timestamptz not null default now());
create table audit_logs(id bigint generated always as identity primary key, actor_id uuid, action text not null, details jsonb, created_at timestamptz not null default now());
create index on xp_transactions(student_id,created_at desc);
create index on orders(student_id);
create index on attendance(student_id,day desc);

-- Role of the caller; '' when signed out or deactivated.
create function my_role() returns text language sql stable security definer set search_path=public as
$$ select coalesce((select role from profiles where id=auth.uid() and active),'') $$;
create function can_teach(s uuid) returns boolean language sql stable security definer set search_path=public as
$$ select my_role()='teacher' and exists(select 1 from group_students gs join groups g on g.id=gs.group_id where gs.student_id=s and g.teacher_id=auth.uid()) $$;
create function can_see(s uuid) returns boolean language sql stable security definer set search_path=public as
$$ select my_role()='director' or can_teach(s) or (my_role()<>'' and s=auth.uid())
 or (my_role()='parent' and exists(select 1 from parent_students where parent_id=auth.uid() and student_id=s)) $$;

-- New accounts are always students. The role is never read from client metadata.
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',new.email)); return new; end $$;
create trigger on_auth_user after insert on auth.users for each row execute function handle_new_user();

create function add_xp(s uuid, amt int, why text) returns void language plpgsql security definer set search_path=public as
$$ begin
 update profiles set xp=xp+amt where id=s and role='student';
 if not found then raise exception 'forbidden'; end if;
 insert into xp_transactions(student_id,actor_id,amount,reason) values(s,auth.uid(),amt,why);
end $$;

create function award_xp(s uuid, amt int) returns void language plpgsql security definer set search_path=public as
$$ begin
 if not (my_role()='director' or (can_teach(s) and amt between 1 and 100)) then raise exception 'forbidden'; end if;
 perform add_xp(s,amt,'award');
end $$;

create function mark_attendance(g uuid, s uuid, st text) returns void language plpgsql security definer set search_path=public as
$$ begin
 if my_role()<>'teacher' or not exists(select 1 from groups join group_students on group_id=groups.id where groups.id=g and teacher_id=auth.uid() and student_id=s)
  then raise exception 'forbidden'; end if;
 insert into attendance(group_id,student_id,teacher_id,status) values(g,s,auth.uid(),st);
 if st='present' and not exists(select 1 from xp_transactions where student_id=s and reason='attendance:'||g||':'||current_date)
  then perform add_xp(s,10,'attendance:'||g||':'||current_date); end if;
exception when unique_violation then raise exception 'duplicate';
end $$;

-- XP is held by pending orders and deducted only on approval.
create function request_order(p uuid) returns void language plpgsql security definer set search_path=public as
$$ declare bal int; cost int; begin
 if my_role()<>'student' then raise exception 'forbidden'; end if;
 select xp into bal from profiles where id=auth.uid() for update;
 select price into cost from products where id=p and active and stock>0;
 if cost is null then raise exception 'no_stock'; end if;
 if bal - coalesce((select sum(price) from orders where student_id=auth.uid() and status='pending'),0) < cost then raise exception 'no_xp'; end if;
 insert into orders(student_id,product_id,price) values(auth.uid(),p,cost);
end $$;

create function review_order(o uuid, ok boolean) returns void language plpgsql security definer set search_path=public as
$$ declare r orders; begin
 if my_role()<>'director' then raise exception 'forbidden'; end if;
 select * into r from orders where id=o and status='pending' for update;
 if not found then raise exception 'duplicate'; end if;
 if ok then
  update products set stock=stock-1 where id=r.product_id and stock>0;
  if not found then raise exception 'no_stock'; end if;
  perform add_xp(r.student_id,-r.price,'order');
 end if;
 update orders set status=case when ok then 'approved' else 'rejected' end where id=o;
end $$;

create function set_account(u uuid, r text, a boolean) returns void language plpgsql security definer set search_path=public as
$$ begin
 if my_role()<>'director' or u=auth.uid() then raise exception 'forbidden'; end if;
 update profiles set role=r, active=a where id=u;
end $$;

create function audit() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into audit_logs(actor_id,action,details) values(auth.uid(),tg_op||' '||tg_table_name,to_jsonb(coalesce(new,old))); return coalesce(new,old); end $$;
do $$ declare t text; begin
 foreach t in array array['profiles','groups','group_students','parent_students','products','orders'] loop
  execute format('create trigger audit_%s after insert or update or delete on %I for each row execute function audit()',t,t);
 end loop;
 foreach t in array array['profiles','groups','group_students','parent_students','attendance','xp_transactions','products','orders','audit_logs'] loop
  execute format('alter table %I enable row level security',t);
 end loop;
 -- Director manages reference data; no one else can write tables directly.
 foreach t in array array['groups','group_students','parent_students','products'] loop
  execute format('create policy director_all on %I for all to authenticated using(my_role()=''director'') with check(my_role()=''director'')',t);
 end loop;
end $$;
create policy r on profiles for select to authenticated using(id=auth.uid() or can_see(id));
create policy r on groups for select to authenticated using(my_role()<>'' and teacher_id=auth.uid());
create policy r on group_students for select to authenticated using(can_see(student_id));
create policy r on parent_students for select to authenticated using(my_role()='parent' and parent_id=auth.uid());
create policy r on attendance for select to authenticated using(can_see(student_id));
create policy r on xp_transactions for select to authenticated using(can_see(student_id));
create policy r on products for select to authenticated using(my_role()<>'');
create policy r on orders for select to authenticated using(my_role()<>'teacher' and can_see(student_id));
create policy r on audit_logs for select to authenticated using(my_role()='director');

-- Internal helpers must not be callable from the API.
revoke execute on function add_xp(uuid,int,text), handle_new_user(), audit() from public, anon, authenticated;

-- Least privilege, stated explicitly (Supabase may not grant table access by default).
revoke all on profiles,groups,group_students,parent_students,attendance,xp_transactions,products,orders,audit_logs from anon, authenticated;
grant usage on schema public to authenticated;
grant select on profiles,groups,group_students,parent_students,attendance,xp_transactions,products,orders,audit_logs to authenticated;
grant insert,update,delete on groups,group_students,parent_students,products to authenticated;
revoke execute on function my_role(),can_teach(uuid),can_see(uuid),award_xp(uuid,int),mark_attendance(uuid,uuid,text),request_order(uuid),review_order(uuid,boolean),set_account(uuid,text,boolean) from public, anon;
grant execute on function my_role(),can_teach(uuid),can_see(uuid),award_xp(uuid,int),mark_attendance(uuid,uuid,text),request_order(uuid),review_order(uuid,boolean),set_account(uuid,text,boolean) to authenticated;
