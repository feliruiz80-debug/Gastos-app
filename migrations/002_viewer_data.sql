create table if not exists viewer_data (
  viewer_id text not null,
  stage text not null default 'production',
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (viewer_id, stage)
);
