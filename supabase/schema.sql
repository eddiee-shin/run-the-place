-- ============================================================
-- runtheplace — initial_schema.sql
-- New O2O schema for Melbourne Running Rewards
-- ============================================================

-- 1. profiles: Basic user data
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url  text,
  running_memo text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- 2. targets: Reward destinations (e.g., Cafes)
create table if not exists public.targets (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  slug            text unique not null,
  description     text,
  category        text default 'cafe',
  address         text,
  lat             double precision,
  lng             double precision,
  goal_distance_km numeric(4,1) default 10.0,
  reward_name     text default 'Free Coffee Upgrade',
  is_active       boolean default true,
  created_at      timestamptz default now()
);

-- 3. activities: Run verification results
create table if not exists public.activities (
  id               uuid primary key default gen_random_uuid(),
  profile_id       uuid references public.profiles(id) on delete cascade,
  target_id        uuid references public.targets(id) on delete set null,
  activity_date    date not null default current_date,
  distance_km      numeric(10,2),
  duration_sec     integer,
  pace_sec_per_km  integer,
  source_app       text,
  status           text not null default 'pending'
    check (status in ('pending', 'verified', 'failed')),
  screenshot_url   text,
  analysis_json    jsonb,
  created_at       timestamptz default now()
);

-- 4. stamps: Earned rewards
create table if not exists public.stamps (
  id               uuid primary key default gen_random_uuid(),
  profile_id       uuid references public.profiles(id) on delete cascade,
  activity_id      uuid references public.activities(id) on delete cascade,
  target_id        uuid references public.targets(id) on delete cascade,
  created_at       timestamptz default now()
);

-- RLS & Policies
alter table public.profiles   enable row level security;
alter table public.targets    enable row level security;
alter table public.activities enable row level security;
alter table public.stamps     enable row level security;

create policy "Profiles: Public viewable" on public.profiles for select using (true);
create policy "Profiles: Owner can update" on public.profiles for update using (auth.uid() = id);

create policy "Targets: Public viewable" on public.targets for select using (true);

create policy "Activities: Owner viewable" on public.activities for select using (auth.uid() = profile_id);
create policy "Activities: Owner can insert" on public.activities for insert with check (auth.uid() = profile_id);

create policy "Stamps: Owner viewable" on public.stamps for select using (auth.uid() = profile_id);

-- ============================================================
-- Initial Data: Melbourne Destinations
-- Coordinates are approximate. Distances from Flinders Station.
-- ============================================================

-- ========== CBD & Inner City ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Patricia Coffee Brewers', 'patricia-coffee', 'Standing-room-only espresso bar. Legendary.', 'cafe', 'Little Bourke St, Melbourne VIC 3000', -37.8127, 144.9634, 0.8, 'Free Long Black');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Brother Baba Budan', 'brother-baba-budan', 'Iconic specialty cafe with hanging chairs.', 'cafe', '359 Little Bourke St, Melbourne VIC 3000', -37.8131, 144.9595, 1.0, 'Free Single Origin');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Hardware Société', 'hardware-societe', 'European-inspired brunch in a laneway gem.', 'cafe', '120 Hardware St, Melbourne VIC 3000', -37.8118, 144.9617, 1.5, 'Free Pastry');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Higher Ground', 'higher-ground', 'Stunning converted power station cafe.', 'cafe', '650 Little Bourke St, Melbourne VIC 3000', -37.8127, 144.9545, 1.8, 'Free Juice');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Market Lane Coffee', 'market-lane-qvm', 'Filter coffee perfection at Queen Vic Market.', 'cafe', 'Queen Victoria Market, Melbourne VIC 3000', -37.8076, 144.9568, 1.5, 'Free Batch Brew');

-- ========== Carlton / Parkville ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Good Measure', 'good-measure', 'The best filter coffee near Lygon St.', 'cafe', '193 Lygon St, Carlton VIC 3053', -37.8014, 144.9669, 2.0, 'Free Batch Brew Upgrade');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Seven Seeds', 'seven-seeds', 'Warehouse roastery serving exceptional brews.', 'cafe', '114 Berkeley St, Carlton VIC 3053', -37.7979, 144.9612, 2.5, 'Free Pour Over');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Princes Park', 'princes-park', 'Popular 3.2km running loop with flat terrain.', 'park', 'Princes Park, Carlton North VIC 3054', -37.7850, 144.9615, 3.5, 'Runner Badge');

-- ========== Fitzroy / Collingwood ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Industry Beans', 'industry-beans', 'Coffee meets innovation in a spacious warehouse.', 'cafe', '3/62 Rose St, Fitzroy VIC 3065', -37.7984, 144.9780, 3.0, 'Free Specialty Latte');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Lune Croissanterie', 'lune-croissanterie', 'Melbourne''s most famous croissants.', 'cafe', '119 Rose St, Fitzroy VIC 3065', -37.7981, 144.9782, 3.0, 'Free Croissant');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Proud Mary', 'proud-mary', 'World-class single origin coffee roasters.', 'cafe', '172 Oxford St, Collingwood VIC 3066', -37.8003, 144.9883, 3.5, 'Free Filter Coffee');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Cibi', 'cibi', 'Minimalist Japanese-Australian cafe & design store.', 'cafe', '45-47 Keele St, Collingwood VIC 3066', -37.7940, 144.9940, 4.0, 'Free Matcha Latte');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Edinburgh Gardens', 'edinburgh-gardens', 'Spacious park with running paths and BBQ areas.', 'park', 'Edinburgh Gardens, Fitzroy North VIC 3068', -37.7860, 144.9830, 4.0, 'Explorer Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Wide Open Road', 'wide-open-road', 'A specialty coffee institution in Collingwood.', 'cafe', '274 Barkly St, Brunswick VIC 3056', -37.7710, 144.9600, 5.5, 'Free Cold Drip');

-- ========== Brunswick / Northcote ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Plug Nickel', 'plug-nickel', 'Third-wave espresso bar in Brunswick East.', 'cafe', '173 Lygon St, Brunswick East VIC 3057', -37.7715, 144.9675, 5.5, 'Free Flat White');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Small Victories', 'small-victories', 'Neighbourhood gem with excellent single origins.', 'cafe', '183 High St, Northcote VIC 3070', -37.7695, 144.9990, 6.5, 'Free Batch Brew');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('CERES Park', 'ceres-park', 'Urban farm and bushland along Merri Creek trail.', 'park', 'CERES, Brunswick East VIC 3057', -37.7645, 144.9785, 6.5, 'Trailblazer Badge');

-- ========== Richmond / Hawthorn ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Top Paddock', 'top-paddock', 'All-day dining with stunning interiors.', 'cafe', '658 Church St, Richmond VIC 3121', -37.8285, 144.9945, 4.0, 'Free Banana Bread');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Axil Coffee Roasters', 'axil-coffee', 'Award-winning roasters in Hawthorn.', 'cafe', '322 Burwood Rd, Hawthorn VIC 3122', -37.8220, 145.0335, 6.0, 'Free Espresso');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Studley Park Boathouse', 'studley-park', 'Scenic riverside cafe along the Yarra Trail.', 'cafe', 'Boathouse Rd, Kew VIC 3101', -37.7985, 145.0120, 5.0, 'Free Scone');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Yarra Trail - Dights Falls', 'dights-falls', 'Beautiful waterfall loop along the Yarra.', 'park', 'Dights Falls, Abbotsford VIC 3067', -37.7940, 145.0010, 4.5, 'Yarra Runner Badge');

-- ========== South Melbourne / Albert Park ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('St Ali', 'st-ali', 'Legendary South Melbourne coffee pioneer.', 'cafe', '12-18 Yarra Pl, South Melbourne VIC 3205', -37.8330, 144.9570, 2.5, 'Free Espresso Tonic');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Clement Coffee', 'clement-coffee', 'South Melbourne Market''s best kept secret.', 'cafe', 'South Melbourne Market VIC 3205', -37.8318, 144.9530, 2.5, 'Free Iced Latte');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Albert Park Lake', 'albert-park-lake', 'Classic 5km running loop around the F1 circuit.', 'park', 'Albert Park Lake, Albert Park VIC 3206', -37.8460, 144.9680, 4.0, 'Lakeside Runner Badge');

-- ========== North Melbourne ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Auction Rooms', 'auction-rooms', 'Industrial-chic North Melbourne institution.', 'cafe', '103-107 Errol St, North Melbourne VIC 3051', -37.7985, 144.9438, 3.0, 'Free Cold Brew');

-- ========== St Kilda / Bayside ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Hobba', 'hobba', 'Bayside brunch destination with great vibes.', 'cafe', '1/33 Inkerman St, St Kilda VIC 3182', -37.8610, 144.9830, 6.0, 'Free Acai Bowl');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Monarch Cakes', 'monarch-cakes', 'Legendary cake shop since 1934.', 'cafe', '103 Acland St, St Kilda VIC 3182', -37.8670, 144.9760, 6.5, 'Free Kugelhopf Slice');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('St Kilda Pier', 'st-kilda-pier', 'Iconic pier with penguin colony at sunset.', 'landmark', 'St Kilda Pier, St Kilda VIC 3182', -37.8640, 144.9660, 6.5, 'Sunset Runner Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Brighton Beach Boxes', 'brighton-beach', 'Iconic colourful bathing boxes by the sea.', 'landmark', 'Esplanade, Brighton VIC 3186', -37.9180, 144.9870, 12.0, 'Beach Runner Badge');

-- ========== West / Footscray ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Rudimentary', 'rudimentary', 'Specialty coffee in Footscray''s creative hub.', 'cafe', '189 Nicholson St, Footscray VIC 3011', -37.7985, 144.8975, 6.5, 'Free Magic');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Williamstown Beach', 'williamstown-beach', 'Beautiful beach with city skyline views.', 'landmark', 'The Esplanade, Williamstown VIC 3016', -37.8630, 144.9010, 10.0, 'Bayside Explorer Badge');

-- ========== Scenic Trails ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Royal Botanic Gardens', 'royal-botanic', 'Melbourne''s beautiful botanical gardens.', 'park', 'Birdwood Ave, Melbourne VIC 3004', -37.8304, 144.9796, 2.0, 'Garden Runner Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('The Tan Track', 'the-tan', 'Melbourne''s most famous 3.8km running loop.', 'park', 'The Tan, Royal Botanic Gardens VIC 3004', -37.8330, 144.9810, 2.5, 'Tan Legend Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Merri Creek Trail', 'merri-creek-trail', 'Scenic creek-side trail from Clifton Hill to Coburg.', 'park', 'Merri Creek Trail, Clifton Hill VIC 3068', -37.7880, 144.9950, 4.5, 'Creek Runner Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Capital City Trail', 'capital-city-trail', '29km loop connecting Melbourne''s inner parks.', 'park', 'Capital City Trail, Melbourne VIC 3000', -37.8200, 144.9500, 3.0, 'Capital Runner Badge');

-- ========== Outer East / Dandenong (~30km) ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Dandenong Market', 'dandenong-market', 'Bustling historic market with diverse street food.', 'landmark', 'Clow St & Cleeland St, Dandenong VIC 3175', -37.9810, 145.2150, 30.0, 'Market Explorer Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('The Public''s Corner', 'publics-corner', 'Modern cafe in the heart of Dandenong.', 'cafe', '1/225 Lonsdale St, Dandenong VIC 3175', -37.9830, 145.2130, 31.0, 'Free Banana Bread');

-- ========== Outer South / Mentone (~25km) ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Mentone Beach', 'mentone-beach', 'Picturesque bay views and coastal trails.', 'landmark', 'Beach Rd, Mentone VIC 3194', -37.9850, 145.0600, 25.0, 'Coastal Runner Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Busy Boy', 'busy-boy', 'Specialty coffee and hearty brunch by the bay.', 'cafe', '86 Balcombe Rd, Mentone VIC 3194', -37.9835, 145.0650, 25.5, 'Free Flat White');

-- ========== Outer North / Craigieburn (~25km) ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Craigieburn ANZAC Park', 'anzac-park', 'Expansive parkland with great running paths.', 'park', 'Windrock Ave, Craigieburn VIC 3064', -37.5900, 144.9300, 26.0, 'Northern Runner Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Waterside Cafe', 'waterside-cafe', 'Relaxed lakeside cafe in Highlands.', 'cafe', '1 Northshore Dr, Craigieburn VIC 3064', -37.5920, 144.9280, 26.5, 'Free Iced Latte');

-- ========== Outer West / Werribee (~30km) ==========
insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Werribee Park', 'werribee-park', 'Historic mansion and formal gardens.', 'park', 'K Road, Werribee South VIC 3030', -37.9300, 144.6700, 32.0, 'Heritage Runner Badge');

insert into public.targets (name, slug, description, category, address, lat, lng, goal_distance_km, reward_name)
values ('Notorious Espresso', 'notorious-espresso', 'Premium coffee and brunch in Werribee.', 'cafe', '81 Watton St, Werribee VIC 3030', -37.9000, 144.6600, 30.5, 'Free Magic');
