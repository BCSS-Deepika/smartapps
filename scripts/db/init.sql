-- Enquiries from the contact form (POST /api/contact). Run once against the Vercel Postgres database.
-- No raw IP address is stored: ip_hash is an HMAC-SHA256 of the address keyed with IP_HASH_SALT,
-- used only to limit each address to 10 enquiries an hour.
create table if not exists enquiries (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null,
  organisation text not null,
  email        text not null,
  phone        text not null default '',
  platform     text not null,
  message      text not null,
  consent_at   timestamptz not null,
  ip_hash      text not null,
  user_agent   text not null default ''
);

-- The rate limit counts one address's enquiries in the last hour.
create index if not exists enquiries_ip_hash_created_at on enquiries (ip_hash, created_at desc);
