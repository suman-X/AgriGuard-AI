CREATE TABLE IF NOT EXISTS analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT,
  crop_type TEXT,
  location TEXT,
  status TEXT DEFAULT 'pending', -- pending, processing, completed, failed
  result JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
