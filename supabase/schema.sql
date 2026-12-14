-- HERD Brief database. Safe to run again at any time (it only adds or updates things).
-- Paste the whole file in Supabase > SQL Editor > New query > Run.

create table if not exists themes (
  id serial primary key,
  slug text unique not null,
  name text not null,
  sort int not null default 0
);

create table if not exists sources (
  id serial primary key,
  name text not null,
  feed_url text unique not null,
  theme_id int references themes(id) on delete set null,
  active boolean not null default true,
  last_fetched_at timestamptz,
  last_error text
);
alter table sources add column if not exists lang text not null default 'en';
alter table sources add column if not exists filter_by_keywords boolean not null default false;

create table if not exists items (
  id bigserial primary key,
  url text unique not null,
  title text not null,
  excerpt text,
  source_id int references sources(id) on delete cascade,
  theme_id int references themes(id) on delete set null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table items add column if not exists lang text not null default 'en';
alter table items drop column if exists fts;
create index if not exists items_published_idx on items (published_at desc);
create index if not exists items_theme_idx on items (theme_id, published_at desc);

create table if not exists theme_keywords (
  id serial primary key,
  theme_id int not null references themes(id) on delete cascade,
  keyword text not null,
  unique (theme_id, keyword)
);

-- Permissions: the public site can read themes, items and source names only.
alter table themes enable row level security;
alter table sources enable row level security;
alter table items enable row level security;
alter table theme_keywords enable row level security;

drop policy if exists "public read themes" on themes;
create policy "public read themes" on themes for select using (true);
drop policy if exists "public read items" on items;
create policy "public read items" on items for select using (true);
drop policy if exists "public read source names" on sources;
create policy "public read source names" on sources for select using (true);

grant usage on schema public to anon, authenticated, service_role;
grant select on public.themes, public.items to anon, authenticated;
grant select (id, name) on public.sources to anon, authenticated;
grant all on public.themes, public.sources, public.items, public.theme_keywords to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Themes
insert into themes (slug, name, sort) values
  ('agriculture-food-security', 'Agriculture and Food Security', 1),
  ('amr', 'Antimicrobial Resistance (AMR)', 2),
  ('ncd', 'Non-Communicable Disease', 3),
  ('ntd', 'Neglected Tropical Diseases (NTD)', 4),
  ('health-system', 'Health System', 5),
  ('gesi', 'Gender Equality and Social Inclusion', 6),
  ('maternal-child-health', 'Maternal and Child Health', 7),
  ('nutrition', 'Nutrition', 8),
  ('srh', 'Sexual and Reproductive Health (SRH)', 9),
  ('climate-change', 'Climate Change', 10),
  ('hr', 'Human Resources', 11),
  ('finance', 'Finance and Funding', 12),
  ('research', 'Research', 13),
  ('it', 'Information Technology', 14)
on conflict (slug) do update set name = excluded.name, sort = excluded.sort;

-- Keywords (English and Nepali). Used to sort stories from general news sources into themes.
-- Add your own rows in the Table Editor > theme_keywords at any time.
insert into theme_keywords (theme_id, keyword)
select t.id, k.keyword from (values
  ('agriculture-food-security','agriculture'),('agriculture-food-security','farmer'),('agriculture-food-security','food security'),('agriculture-food-security','crop'),('agriculture-food-security','irrigation'),('agriculture-food-security','pollinat'),
  ('agriculture-food-security','कृषि'),('agriculture-food-security','किसान'),('agriculture-food-security','खाद्य सुरक्षा'),('agriculture-food-security','खेती'),('agriculture-food-security','सिँचाइ'),
  ('amr','antimicrobial'),('amr','antibiotic'),('amr','drug resistance'),('amr','superbug'),
  ('amr','एन्टिबायोटिक'),('amr','एन्टिमाइक्रोबियल'),('amr','औषधि प्रतिरोध'),
  ('ncd','non-communicable'),('ncd','noncommunicable'),('ncd','diabetes'),('ncd','hypertension'),('ncd','cancer'),('ncd','cardiovascular'),('ncd','heart disease'),('ncd','tobacco'),('ncd','sugar-sweetened'),('ncd','obesity'),
  ('ncd','मधुमेह'),('ncd','उच्च रक्तचाप'),('ncd','क्यान्सर'),('ncd','मुटुरोग'),('ncd','सुर्तीजन्य'),('ncd','सरुवा नहुने'),
  ('ntd','neglected tropical'),('ntd','dengue'),('ntd','kala-azar'),('ntd','kala azar'),('ntd','leishmaniasis'),('ntd','leprosy'),('ntd','filariasis'),('ntd','rabies'),('ntd','snakebite'),
  ('ntd','डेंगु'),('ntd','कालाजार'),('ntd','कुष्ठरोग'),('ntd','हात्तीपाइले'),('ntd','रेबिज'),('ntd','सर्पदंश'),
  ('health-system','health system'),('health-system','health policy'),('health-system','health insurance'),('health-system','primary health care'),('health-system','health workforce'),('health-system','ministry of health'),('health-system','universal health coverage'),('health-system','hospital'),
  ('health-system','स्वास्थ्य प्रणाली'),('health-system','स्वास्थ्य बीमा'),('health-system','स्वास्थ्य नीति'),('health-system','स्वास्थ्य मन्त्रालय'),('health-system','स्वास्थ्यकर्मी'),('health-system','अस्पताल'),
  ('gesi','gender equality'),('gesi','social inclusion'),('gesi','women empowerment'),('gesi','gender-based violence'),('gesi','gender based violence'),('gesi','disability'),('gesi','dalit'),('gesi','marginalised'),('gesi','marginalized'),
  ('gesi','लैङ्गिक समानता'),('gesi','लैङ्गिक हिंसा'),('gesi','सामाजिक समावेशीकरण'),('gesi','महिला सशक्तीकरण'),('gesi','अपाङ्गता'),('gesi','दलित'),
  ('maternal-child-health','maternal'),('maternal-child-health','newborn'),('maternal-child-health','child health'),('maternal-child-health','antenatal'),('maternal-child-health','childbirth'),('maternal-child-health','immunisation'),('maternal-child-health','immunization'),('maternal-child-health','vaccination'),
  ('maternal-child-health','मातृ'),('maternal-child-health','नवजात'),('maternal-child-health','सुत्केरी'),('maternal-child-health','गर्भवती'),('maternal-child-health','खोप'),('maternal-child-health','बाल स्वास्थ्य'),
  ('nutrition','nutrition'),('nutrition','malnutrition'),('nutrition','stunting'),('nutrition','wasting'),('nutrition','anaemia'),('nutrition','anemia'),('nutrition','breastfeeding'),('nutrition','ultra-processed'),
  ('nutrition','पोषण'),('nutrition','कुपोषण'),('nutrition','पुड्कोपन'),('nutrition','रक्तअल्पता'),('nutrition','स्तनपान'),
  ('srh','reproductive health'),('srh','family planning'),('srh','contracepti'),('srh','abortion'),('srh','adolescent'),('srh','menstrua'),('srh','sexual health'),
  ('srh','प्रजनन स्वास्थ्य'),('srh','परिवार नियोजन'),('srh','गर्भपतन'),('srh','किशोरकिशोरी'),('srh','महिनावारी'),('srh','यौन स्वास्थ्य'),
  ('climate-change','climate'),('climate-change','flood'),('climate-change','drought'),('climate-change','glacier'),('climate-change','heatwave'),('climate-change','landslide'),
  ('climate-change','जलवायु'),('climate-change','बाढी'),('climate-change','खडेरी'),('climate-change','हिमनदी'),('climate-change','पहिरो'),
  ('hr','human resource'),('hr','recruitment'),('hr','workforce'),('hr','labour act'),('hr','labor law'),('hr','minimum wage'),('hr','employee'),('hr','hiring'),('hr','vacancy'),
  ('hr','मानव संसाधन'),('hr','श्रम ऐन'),('hr','रोजगारी'),('hr','न्यूनतम पारिश्रमिक'),('hr','कर्मचारी'),('hr','भर्ना'),('hr','श्रम'),
  ('finance','funding'),('finance','grant'),('finance','donor'),('finance','budget'),('finance','foreign aid'),('finance','fiscal'),('finance','tax'),('finance','fcdo'),('finance','usaid'),
  ('finance','अनुदान'),('finance','बजेट'),('finance','वैदेशिक सहायता'),('finance','दाता'),('finance','राजस्व'),
  ('research','research'),('research','study finds'),('research','clinical trial'),('research','journal'),('research','survey'),('research','evidence'),
  ('research','अनुसन्धान'),('research','अध्ययन'),('research','सर्वेक्षण'),('research','शोध'),
  ('it','information technology'),('it','software'),('it','digital health'),('it','artificial intelligence'),('it','cybersecurity'),('it','cyber security'),('it','telemedicine'),('it','e-governance'),('it','data protection'),('it','ai'),
  ('it','सूचना प्रविधि'),('it','प्रविधि'),('it','डिजिटल'),('it','साइबर'),('it','कृत्रिम बुद्धिमत्ता'),('it','सफ्टवेयर'),('it','एआई')
) as k(slug, keyword)
join themes t on t.slug = k.slug
on conflict (theme_id, keyword) do nothing;

-- Sources. "filter_by_keywords = true" keeps only stories that match a theme keyword.
-- Nepali outlets: feeds listed by FeedSpot; Kantipur has no confirmed public feed, so it uses Google News.
insert into sources (name, feed_url, theme_id, lang, filter_by_keywords)
select v.name, v.url, t.id, v.lang, v.filt from (values
  ('Onlinekhabar (नेपाली)', 'https://www.onlinekhabar.com/feed', null, 'ne', true),
  ('Setopati (नेपाली)', 'https://www.setopati.com/feed', null, 'ne', true),
  ('Ratopati (नेपाली)', 'https://www.ratopati.com/feed', null, 'ne', true),
  ('Rajdhani Daily (नेपाली)', 'https://www.rajdhanidaily.com/feed', null, 'ne', true),
  ('Kantipur (नेपाली, via Google News)', 'https://news.google.com/rss/search?q=site:ekantipur.com+when:7d&hl=ne&gl=NP&ceid=NP:ne', null, 'ne', true),

  ('Onlinekhabar English', 'https://english.onlinekhabar.com/feed', null, 'en', true),
  ('Nepali Times', 'https://nepalitimes.com/feed/', null, 'en', true),
  ('The Kathmandu Post (via Google News)', 'https://news.google.com/rss/search?q=site:kathmandupost.com+when:7d&hl=en-NP&gl=NP&ceid=NP:en', null, 'en', true),

  ('Google News (नेपाली): Agriculture', 'https://news.google.com/rss/search?q=कृषि OR किसान OR "खाद्य सुरक्षा"&hl=ne&gl=NP&ceid=NP:ne', 'agriculture-food-security', 'ne', false),
  ('Google News (नेपाली): AMR', 'https://news.google.com/rss/search?q=एन्टिबायोटिक OR "औषधि प्रतिरोध"&hl=ne&gl=NP&ceid=NP:ne', 'amr', 'ne', false),
  ('Google News (नेपाली): NCD', 'https://news.google.com/rss/search?q=मधुमेह OR "उच्च रक्तचाप" OR क्यान्सर OR मुटुरोग&hl=ne&gl=NP&ceid=NP:ne', 'ncd', 'ne', false),
  ('Google News (नेपाली): NTD', 'https://news.google.com/rss/search?q=डेंगु OR कालाजार OR कुष्ठरोग OR रेबिज&hl=ne&gl=NP&ceid=NP:ne', 'ntd', 'ne', false),
  ('Google News (नेपाली): Health system', 'https://news.google.com/rss/search?q="स्वास्थ्य बीमा" OR "स्वास्थ्य नीति" OR "स्वास्थ्य मन्त्रालय"&hl=ne&gl=NP&ceid=NP:ne', 'health-system', 'ne', false),
  ('Google News (नेपाली): GESI', 'https://news.google.com/rss/search?q="लैङ्गिक हिंसा" OR "लैङ्गिक समानता" OR "सामाजिक समावेशीकरण"&hl=ne&gl=NP&ceid=NP:ne', 'gesi', 'ne', false),
  ('Google News (नेपाली): Maternal and child health', 'https://news.google.com/rss/search?q=सुत्केरी OR नवजात OR "मातृ मृत्यु" OR खोप&hl=ne&gl=NP&ceid=NP:ne', 'maternal-child-health', 'ne', false),
  ('Google News (नेपाली): Nutrition', 'https://news.google.com/rss/search?q=पोषण OR कुपोषण OR पुड्कोपन&hl=ne&gl=NP&ceid=NP:ne', 'nutrition', 'ne', false),
  ('Google News (नेपाली): SRH', 'https://news.google.com/rss/search?q="प्रजनन स्वास्थ्य" OR "परिवार नियोजन" OR किशोरकिशोरी&hl=ne&gl=NP&ceid=NP:ne', 'srh', 'ne', false),
  ('Google News (नेपाली): Climate', 'https://news.google.com/rss/search?q="जलवायु परिवर्तन" OR बाढी OR खडेरी&hl=ne&gl=NP&ceid=NP:ne', 'climate-change', 'ne', false),
  ('Google News (नेपाली): Human Resources', 'https://news.google.com/rss/search?q="श्रम ऐन" OR "मानव संसाधन" OR "न्यूनतम पारिश्रमिक"&hl=ne&gl=NP&ceid=NP:ne', 'hr', 'ne', false),
  ('Google News (नेपाली): Finance', 'https://news.google.com/rss/search?q="वैदेशिक सहायता" OR अनुदान OR बजेट&hl=ne&gl=NP&ceid=NP:ne', 'finance', 'ne', false),
  ('Google News (नेपाली): Research', 'https://news.google.com/rss/search?q=अनुसन्धान OR "अध्ययन प्रतिवेदन" OR सर्वेक्षण&hl=ne&gl=NP&ceid=NP:ne', 'research', 'ne', false),
  ('Google News (नेपाली): IT', 'https://news.google.com/rss/search?q="सूचना प्रविधि" OR "कृत्रिम बुद्धिमत्ता" OR साइबर&hl=ne&gl=NP&ceid=NP:ne', 'it', 'ne', false),

  ('Google News: Agriculture and food security', 'https://news.google.com/rss/search?q=nepal agriculture OR "food security" OR farmers&hl=en-NP&gl=NP&ceid=NP:en', 'agriculture-food-security', 'en', false),
  ('Google News: AMR', 'https://news.google.com/rss/search?q="antimicrobial resistance" OR "antibiotic resistance"&hl=en&gl=US&ceid=US:en', 'amr', 'en', false),
  ('Google News: NTD', 'https://news.google.com/rss/search?q="neglected tropical diseases" OR "kala-azar" OR dengue nepal&hl=en-NP&gl=NP&ceid=NP:en', 'ntd', 'en', false),
  ('Google News: GESI', 'https://news.google.com/rss/search?q=nepal "gender equality" OR "social inclusion" OR "gender-based violence"&hl=en-NP&gl=NP&ceid=NP:en', 'gesi', 'en', false),
  ('Google News: Maternal and child health', 'https://news.google.com/rss/search?q=nepal maternal OR newborn OR "child health"&hl=en-NP&gl=NP&ceid=NP:en', 'maternal-child-health', 'en', false),
  ('Google News: SRH', 'https://news.google.com/rss/search?q=nepal "reproductive health" OR "family planning" OR adolescent health&hl=en-NP&gl=NP&ceid=NP:en', 'srh', 'en', false),
  ('Google News: Climate and health', 'https://news.google.com/rss/search?q="climate change" health nepal OR "south asia"&hl=en-NP&gl=NP&ceid=NP:en', 'climate-change', 'en', false),
  ('Google News: Human resources', 'https://news.google.com/rss/search?q="human resources" OR "health workforce" OR "labour market" nepal&hl=en-NP&gl=NP&ceid=NP:en', 'hr', 'en', false),
  ('Google News: Research', 'https://news.google.com/rss/search?q=nepal health research study OR "policy brief"&hl=en-NP&gl=NP&ceid=NP:en', 'research', 'en', false),
  ('Google News: IT and digital health', 'https://news.google.com/rss/search?q="digital health" OR "health information system" OR "artificial intelligence" healthcare nepal&hl=en-NP&gl=NP&ceid=NP:en', 'it', 'en', false),
  ('Google News: Cybersecurity and ICT', 'https://news.google.com/rss/search?q=nepal cybersecurity OR "data protection" OR "ICT policy"&hl=en-NP&gl=NP&ceid=NP:en', 'it', 'en', false)
) as v(name, url, slug, lang, filt)
left join themes t on t.slug = v.slug
on conflict (feed_url) do nothing;


-- ======================================================================
-- Version 3: regions (Nepal / South Asia / World), Mental Health, more sources
-- ======================================================================
alter table sources add column if not exists region text not null default 'world';
alter table items add column if not exists region text not null default 'world';
create index if not exists items_region_idx on items (region, published_at desc);

create table if not exists region_keywords (
  id serial primary key,
  region text not null check (region in ('nepal', 'south-asia')),
  keyword text not null,
  unique (region, keyword)
);
alter table region_keywords enable row level security;
grant all on public.region_keywords to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Words that decide a story's region. Nepal wins over South Asia; anything else uses the source's default.
insert into region_keywords (region, keyword) values
  ('nepal','nepal'),('nepal','kathmandu'),('nepal','lalitpur'),('nepal','bhaktapur'),('nepal','pokhara'),('nepal','jumla'),
  ('nepal','karnali'),('nepal','madhesh'),('nepal','lumbini'),('nepal','bagmati'),('nepal','gandaki'),('nepal','koshi'),('nepal','sudurpashchim'),
  ('nepal','नेपाल'),('nepal','काठमाडौँ'),('nepal','काठमाडौं'),('nepal','ललितपुर'),('nepal','भक्तपुर'),('nepal','पोखरा'),('nepal','जुम्ला'),
  ('nepal','कर्णाली'),('nepal','मधेश'),('nepal','लुम्बिनी'),('nepal','बागमती'),('nepal','गण्डकी'),('nepal','कोशी'),('nepal','सुदूरपश्चिम'),
  ('south-asia','south asia'),('south-asia','south-asia'),('south-asia','india'),('south-asia','bangladesh'),('south-asia','pakistan'),
  ('south-asia','sri lanka'),('south-asia','bhutan'),('south-asia','afghanistan'),('south-asia','maldives'),('south-asia','saarc'),
  ('south-asia','bimstec'),('south-asia','dhaka'),('south-asia','delhi'),('south-asia','mumbai'),('south-asia','colombo'),
  ('south-asia','islamabad'),('south-asia','thimphu'),('south-asia','kabul'),
  ('south-asia','दक्षिण एसिया'),('south-asia','दक्षिण एशिया'),('south-asia','भारत'),('south-asia','बंगलादेश'),('south-asia','बङ्गलादेश'),
  ('south-asia','पाकिस्तान'),('south-asia','श्रीलङ्का'),('south-asia','श्रीलंका'),('south-asia','भुटान'),('south-asia','अफगानिस्तान'),
  ('south-asia','मालदिभ्स'),('south-asia','सार्क'),('south-asia','बिमस्टेक'),('south-asia','दिल्ली'),('south-asia','ढाका')
on conflict (region, keyword) do nothing;

-- New theme: Mental Health (appears in the sidebar under "Thematic areas")
insert into themes (slug, name, sort) values ('mental-health', 'Mental Health', 15)
on conflict (slug) do update set name = excluded.name, sort = excluded.sort;

insert into theme_keywords (theme_id, keyword)
select t.id, k.keyword from (values
  ('mental-health','mental health'),('mental-health','mental illness'),('mental-health','mental disorder'),('mental-health','depression'),
  ('mental-health','anxiety'),('mental-health','psychosocial'),('mental-health','psychiatr'),('mental-health','psycholog'),
  ('mental-health','suicide prevention'),('mental-health','self-harm'),('mental-health','substance use'),('mental-health','counselling'),
  ('mental-health','counseling'),('mental-health','trauma'),('mental-health','ptsd'),('mental-health','burnout'),
  ('mental-health','मानसिक स्वास्थ्य'),('mental-health','मानसिक रोग'),('mental-health','मानसिक तनाव'),('mental-health','मनोसामाजिक'),
  ('mental-health','मनोरोग'),('mental-health','मनोविज्ञान'),('mental-health','मनोपरामर्श'),('mental-health','डिप्रेसन'),
  ('mental-health','आत्महत्या रोकथाम'),('mental-health','लागुपदार्थ')
) as k(slug, keyword)
join themes t on t.slug = k.slug
on conflict (theme_id, keyword) do nothing;

-- Default region for existing sources (only touches sources still on the default)
update sources set region = 'nepal'
where region = 'world'
  and (lang = 'ne' or feed_url ilike '%nepal%' or name ilike '%kathmandu%' or name ilike '%nepali times%' or name ilike '%onlinekhabar%');

-- More sources. Region is the default for stories that do not name a place.
insert into sources (name, feed_url, theme_id, lang, filter_by_keywords, region)
select v.name, v.url, t.id, v.lang, v.filt, v.region from (values
  -- Nepal, English
  ('The Himalayan Times: Health', 'https://thehimalayantimes.com/rssFeed/33', null, 'en', true, 'nepal'),
  ('The Himalayan Times: Kathmandu', 'https://thehimalayantimes.com/rssFeed/14', null, 'en', true, 'nepal'),
  ('Khabarhub English', 'https://english.khabarhub.com/feed/', null, 'en', true, 'nepal'),
  ('Republica (via Google News)', 'https://news.google.com/rss/search?q=site:myrepublica.nagariknetwork.com+when:7d&hl=en-NP&gl=NP&ceid=NP:en', null, 'en', true, 'nepal'),
  ('The Annapurna Express (via Google News)', 'https://news.google.com/rss/search?q=site:theannapurnaexpress.com+when:7d&hl=en-NP&gl=NP&ceid=NP:en', null, 'en', true, 'nepal'),
  -- Nepal, Nepali
  ('Nagarik (नेपाली, via Google News)', 'https://news.google.com/rss/search?q=site:nagariknews.nagariknetwork.com+when:7d&hl=ne&gl=NP&ceid=NP:ne', null, 'ne', true, 'nepal'),
  ('Annapurna Post (नेपाली, via Google News)', 'https://news.google.com/rss/search?q=site:annapurnapost.com+when:7d&hl=ne&gl=NP&ceid=NP:ne', null, 'ne', true, 'nepal'),
  ('Gorkhapatra (नेपाली, via Google News)', 'https://news.google.com/rss/search?q=site:gorkhapatraonline.com+when:7d&hl=ne&gl=NP&ceid=NP:ne', null, 'ne', true, 'nepal'),
  ('Google News (नेपाली): स्वास्थ्य', 'https://news.google.com/rss/search?q=स्वास्थ्य OR रोग OR उपचार&hl=ne&gl=NP&ceid=NP:ne', null, 'ne', true, 'nepal'),
  -- South Asia
  ('SCMP: South Asia', 'https://www.scmp.com/rss/325331/feed', null, 'en', true, 'south-asia'),
  ('Google News: South Asia health', 'https://news.google.com/rss/search?q="south asia" health OR "public health"&hl=en&gl=US&ceid=US:en', null, 'en', true, 'south-asia'),
  ('Google News: India and Bangladesh health policy', 'https://news.google.com/rss/search?q=india OR bangladesh OR pakistan "health policy" OR "public health" OR nutrition&hl=en&gl=US&ceid=US:en', null, 'en', true, 'south-asia'),
  ('Google News: South Asia climate and agriculture', 'https://news.google.com/rss/search?q="south asia" climate OR agriculture OR "food security"&hl=en&gl=US&ceid=US:en', null, 'en', true, 'south-asia'),
  ('Google News: South Asia funding', 'https://news.google.com/rss/search?q="south asia" health funding OR donor OR grant&hl=en&gl=US&ceid=US:en', 'finance', 'en', false, 'south-asia'),
  -- World
  ('Health Policy Watch', 'https://healthpolicy-watch.news/feed', null, 'en', true, 'world'),
  ('Google News: global health research', 'https://news.google.com/rss/search?q="global health" research OR study OR evidence&hl=en&gl=US&ceid=US:en', 'research', 'en', false, 'world'),
  ('Google News: global digital health', 'https://news.google.com/rss/search?q="digital health" OR "health AI" OR "health information systems"&hl=en&gl=US&ceid=US:en', 'it', 'en', false, 'world'),
  ('Google News: global health financing', 'https://news.google.com/rss/search?q="global health" funding OR financing OR "development assistance"&hl=en&gl=US&ceid=US:en', 'finance', 'en', false, 'world'),
  ('Google News: global NCDs and nutrition', 'https://news.google.com/rss/search?q="non-communicable diseases" OR malnutrition OR "ultra-processed"&hl=en&gl=US&ceid=US:en', null, 'en', true, 'world'),
  -- Mental Health
  ('Google News: Nepal mental health', 'https://news.google.com/rss/search?q=nepal "mental health" OR depression OR psychosocial&hl=en-NP&gl=NP&ceid=NP:en', 'mental-health', 'en', false, 'nepal'),
  ('Google News (नेपाली): मानसिक स्वास्थ्य', 'https://news.google.com/rss/search?q="मानसिक स्वास्थ्य" OR मनोसामाजिक OR डिप्रेसन OR मनोपरामर्श&hl=ne&gl=NP&ceid=NP:ne', 'mental-health', 'ne', false, 'nepal'),
  ('Google News: South Asia mental health', 'https://news.google.com/rss/search?q="mental health" india OR bangladesh OR pakistan OR "south asia"&hl=en&gl=US&ceid=US:en', 'mental-health', 'en', false, 'south-asia'),
  ('Google News: global mental health', 'https://news.google.com/rss/search?q="global mental health" OR "mental health" WHO&hl=en&gl=US&ceid=US:en', 'mental-health', 'en', false, 'world')
) as v(name, url, slug, lang, filt, region)
left join themes t on t.slug = v.slug
on conflict (feed_url) do nothing;
