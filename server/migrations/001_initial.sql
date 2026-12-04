create table if not exists profile (
 id integer primary key default 1 check (id=1), name text not null default 'Ammar Sagar', title text,
 email text, location text, profile_picture text, introduction text, biography text, career_goals text,
 professional_description text, updated_at timestamptz not null default now()
);
create table if not exists hero_settings (
 id integer primary key default 1 check (id=1), main_heading text, subtitle text, professional_title text,
 typing_texts jsonb not null default '[]', introduction text, profile_picture text, availability_status text,
 primary_button_text text, primary_button_url text, secondary_button_text text, secondary_button_url text,
 background text, image_settings jsonb not null default '{}', updated_at timestamptz not null default now()
);
create table if not exists about_settings (
 id integer primary key default 1 check (id=1), section_title text, subtitle text, paragraphs jsonb not null default '[]',
 background text, interests jsonb not null default '[]', journey text, career_goals text,
 images jsonb not null default '[]', cards jsonb not null default '[]', updated_at timestamptz not null default now()
);
create table if not exists website_sections (
 id uuid primary key default gen_random_uuid(), key text unique, title text not null, subtitle text, description text,
 section_type text not null default 'custom', layout text not null default 'grid', background text,
 colors jsonb not null default '{}', image text, published boolean not null default true,
 visible boolean not null default true, display_order integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists content_blocks (
 id uuid primary key default gen_random_uuid(), section_id uuid references website_sections(id) on delete cascade,
 block_type text not null, content jsonb not null default '{}', display_order integer not null default 0,
 visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists skill_categories (
 id uuid primary key default gen_random_uuid(), title text not null, description text, icon text,
 display_order integer not null default 0, visible boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists skills (
 id uuid primary key default gen_random_uuid(), category_id uuid references skill_categories(id) on delete cascade,
 name text not null, description text, icon text, proficiency_label text,
 proficiency_percent integer check (proficiency_percent is null or proficiency_percent between 0 and 100),
 display_order integer not null default 0, visible boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists experience (
 id uuid primary key default gen_random_uuid(), title text not null, organization text, duration text,
 start_date date, end_date date, descriptions jsonb not null default '[]', responsibilities jsonb not null default '[]',
 technologies jsonb not null default '[]', logo text, display_order integer not null default 0, published boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists projects (
 id uuid primary key default gen_random_uuid(), title text not null, short_description text, full_description text,
 category text, thumbnail text, screenshots jsonb not null default '[]', technologies jsonb not null default '[]',
 github_url text, live_url text, start_date date, status text not null default 'draft',
 featured boolean not null default false, display_order integer not null default 0, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists certificates (
 id uuid primary key default gen_random_uuid(), name text not null, issuer text, issue_date date, expiration_date date,
 credential_id text, credential_url text, image text, pdf text, description text, category text,
 display_order integer not null default 0, visible boolean not null default true, published boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists education (
 id uuid primary key default gen_random_uuid(), institution text not null, qualification text, degree text, semester text,
 cgpa text, start_date date, end_date date, description text, logo text, display_order integer not null default 0,
 visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists achievements (
 id uuid primary key default gen_random_uuid(), title text not null, number text, description text, icon text, image text,
 display_order integer not null default 0, visible boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists career_goals (
 id uuid primary key default gen_random_uuid(), title text not null, description text, target_date date,
 display_order integer not null default 0, visible boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists contact_messages (
 id uuid primary key default gen_random_uuid(), sender_name text, sender_email text, subject text,
 message text not null check (char_length(message) between 1 and 5000), read boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists media_assets (
 id uuid primary key default gen_random_uuid(), name text not null, bucket text not null default 'portfolio-media',
 path text not null, public_url text, mime_type text, size_bytes bigint, metadata jsonb not null default '{}',
 created_at timestamptz not null default now()
);
create table if not exists social_links (
 id uuid primary key default gen_random_uuid(), platform text not null, url text not null, icon text, label text,
 display_order integer not null default 0, visible boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists navigation_items (
 id uuid primary key default gen_random_uuid(), label text not null, destination text not null,
 section_id uuid references website_sections(id) on delete set null, display_order integer not null default 0,
 visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists theme_settings (
 id integer primary key default 1 check (id=1), mode text not null default 'dark', primary_background text,
 secondary_background text, card_background text, primary_accent text, secondary_accent text,
 text_color text, muted_text_color text, border_color text, font_family text, font_size text, border_radius text,
 button_style text, card_style text, section_spacing text, gradients jsonb not null default '{}',
 navigation text, footer text, published boolean not null default true, updated_at timestamptz not null default now()
);
create table if not exists cvs (
 id uuid primary key default gen_random_uuid(), name text not null, url text not null, active boolean not null default false,
 download_text text, enabled boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists seo_settings (
 id integer primary key default 1 check (id=1), title text, description text, keywords text, og_title text,
 og_description text, og_image text, favicon text, canonical_url text, updated_at timestamptz not null default now()
);
create table if not exists website_settings (
 id integer primary key default 1 check (id=1), website_name text, logo text, footer_text text, contact_email text,
 location text, copyright text, maintenance_mode boolean not null default false, visible boolean not null default true,
 updated_at timestamptz not null default now()
);
create table if not exists admin_activity_logs (
 id uuid primary key default gen_random_uuid(), action text not null, affected_content text, details jsonb not null default '{}',
 created_at timestamptz not null default now()
);
create index if not exists idx_projects_published_order on projects(published,display_order);
create index if not exists idx_sections_published_order on website_sections(published,visible,display_order);
create index if not exists idx_skills_category_order on skills(category_id,visible,display_order);
create index if not exists idx_certificates_visible_order on certificates(visible,published,display_order);
create index if not exists idx_contact_created on contact_messages(created_at desc);
create index if not exists idx_activity_created on admin_activity_logs(created_at desc);

insert into profile(id,name,title,email,location,introduction,biography,career_goals)
values(1,'Ammar Sagar','Aspiring Software Engineer','amaaryounus792@gmail.com','Lahore, Pakistan',
 'I am an aspiring software engineer passionate about building innovative digital solutions.',
 'I am Ammar Sagar, an aspiring software engineer and BS Computer Science student at The University of Lahore.',
 'Become a successful and skilled software engineer and build innovative, impactful solutions.')
on conflict(id) do nothing;
insert into hero_settings(id,main_heading,professional_title,typing_texts,introduction,availability_status)
values(1,'Ammar Sagar','Aspiring Software Engineer','["Salesforce Developer","Salesforce Administrator","Full-Stack Web Developer"]',
 'I am an aspiring software engineer passionate about building innovative digital solutions.','Open to Learning & Opportunities')
on conflict(id) do nothing;
insert into website_settings(id,website_name,footer_text,contact_email,location,copyright)
values(1,'Ammar Sagar','Building skills, exploring technologies, and creating innovative digital solutions.','amaaryounus792@gmail.com','Lahore, Pakistan','Ammar Sagar. All Rights Reserved.')
on conflict(id) do nothing;
