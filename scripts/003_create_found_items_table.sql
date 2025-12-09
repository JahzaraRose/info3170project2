-- Create found_items table
CREATE TABLE IF NOT EXISTS public.found_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  found_location TEXT NOT NULL,
  found_date DATE NOT NULL,
  current_location TEXT NOT NULL,
  additional_details TEXT,
  handed_to_security BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'unclaimed' CHECK (status IN ('unclaimed', 'claimed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.found_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for found_items
-- Anyone can view found items (for public browse)
CREATE POLICY "Anyone can view found items"
  ON public.found_items FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can insert their own found items"
  ON public.found_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own found items"
  ON public.found_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Security can update any found item"
  ON public.found_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('security', 'admin')
    )
  );
