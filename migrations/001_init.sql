CREATE TABLE IF NOT EXISTS medicines (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  dosage TEXT NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS medicines_user_id_idx ON medicines (user_id);

CREATE TABLE IF NOT EXISTS medicine_schedules (
  id BIGSERIAL PRIMARY KEY,
  medicine_id BIGINT NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  time_of_day TIME NOT NULL,
  days_of_week SMALLINT[] NOT NULL DEFAULT '{0,1,2,3,4,5,6}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS medicine_schedules_medicine_id_idx ON medicine_schedules (medicine_id);

CREATE TABLE IF NOT EXISTS dose_logs (
  id BIGSERIAL PRIMARY KEY,
  schedule_id BIGINT NOT NULL REFERENCES medicine_schedules(id) ON DELETE CASCADE,
  dose_date DATE NOT NULL,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (schedule_id, dose_date)
);
