-- ============================================================
-- SUFYAN RENT A CAR — Supabase SQL Schema & RLS Policies
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

-- ─── 1. CARS TABLE ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.cars (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  category        text NOT NULL DEFAULT 'Sedan',
  price_per_day   numeric NOT NULL CHECK (price_per_day >= 0),
  discount_price  numeric,
  is_available    boolean NOT NULL DEFAULT true,
  available_from  date,
  available_to    date,
  images          text[] NOT NULL DEFAULT '{}',
  description     text NOT NULL DEFAULT '',
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- ─── 2. BOOKINGS TABLE ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bookings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id          uuid REFERENCES public.cars(id) ON DELETE SET NULL,
  customer_name   text NOT NULL,
  customer_phone  text NOT NULL,
  pickup_date     date NOT NULL,
  pickup_time     time NOT NULL DEFAULT '09:00',
  return_date     date NOT NULL,
  total_price     numeric NOT NULL CHECK (total_price >= 0),
  status          text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','confirmed','cancelled')),
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- ─── 3. OFFERS TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.offers (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id           uuid REFERENCES public.cars(id) ON DELETE CASCADE,
  title            text NOT NULL,
  discount_percent numeric NOT NULL CHECK (discount_percent BETWEEN 1 AND 99),
  start_date       date NOT NULL,
  end_date         date NOT NULL,
  is_active        boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- ─── 4. ENABLE ROW LEVEL SECURITY ────────────────────────────
ALTER TABLE public.cars    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers  ENABLE ROW LEVEL SECURITY;

-- ─── 5. RLS POLICIES: CARS ───────────────────────────────────
-- Public can read available cars
CREATE POLICY "Public read available cars"
  ON public.cars FOR SELECT
  USING (is_available = true);

-- Authenticated admin can read ALL cars (including unavailable)
CREATE POLICY "Admin read all cars"
  ON public.cars FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated admin can insert
CREATE POLICY "Admin insert cars"
  ON public.cars FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated admin can update
CREATE POLICY "Admin update cars"
  ON public.cars FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated admin can delete
CREATE POLICY "Admin delete cars"
  ON public.cars FOR DELETE
  TO authenticated
  USING (true);

-- ─── 6. RLS POLICIES: BOOKINGS ───────────────────────────────
-- Anyone (anon) can INSERT a booking (customer booking flow)
CREATE POLICY "Public can create bookings"
  ON public.bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only authenticated admin can SELECT bookings
CREATE POLICY "Admin read bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated admin can UPDATE bookings (e.g. status changes)
CREATE POLICY "Admin update bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Only authenticated admin can DELETE bookings
CREATE POLICY "Admin delete bookings"
  ON public.bookings FOR DELETE
  TO authenticated
  USING (true);

-- ─── 7. RLS POLICIES: OFFERS ─────────────────────────────────
-- Public can read active offers
CREATE POLICY "Public read active offers"
  ON public.offers FOR SELECT
  USING (is_active = true);

-- Authenticated admin can read ALL offers
CREATE POLICY "Admin read all offers"
  ON public.offers FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated admin can insert
CREATE POLICY "Admin insert offers"
  ON public.offers FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated admin can update
CREATE POLICY "Admin update offers"
  ON public.offers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated admin can delete
CREATE POLICY "Admin delete offers"
  ON public.offers FOR DELETE
  TO authenticated
  USING (true);

-- ─── 8. SUPABASE STORAGE: car-images bucket ──────────────────
-- Run these in the Storage section OR via SQL:

-- Create storage bucket (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('car-images', 'car-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to car-images
CREATE POLICY "Admin can upload car images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'car-images');

-- Allow public to view car images
CREATE POLICY "Public can view car images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'car-images');

-- Allow authenticated to update/delete their uploads
CREATE POLICY "Admin can update car images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'car-images');

CREATE POLICY "Admin can delete car images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'car-images');

-- ─── 9. SEED SAMPLE DATA (Optional — remove in production) ───
INSERT INTO public.cars (name, category, price_per_day, description, images, is_available)
VALUES
  (
    'Toyota Corolla GLI 2023',
    'Sedan',
    5000,
    'Automatic transmission, 5 seats, fuel-efficient 1.3L engine, full AC, Bluetooth audio, GPS navigation, power windows. Perfect for family trips and business travel.',
    '{}',
    true
  ),
  (
    'Honda BRV 2022',
    'SUV',
    8000,
    '7-seater SUV, automatic, spacious cargo area, dual-zone climate control, rear camera, keyless entry. Ideal for long trips and groups.',
    '{}',
    true
  ),
  (
    'Suzuki Alto VXR 2024',
    'Hatchback',
    2500,
    'Manual 5-speed, 5 seats, 660cc engine, excellent fuel economy, compact and easy to park. Great for city commutes.',
    '{}',
    true
  )
ON CONFLICT DO NOTHING;

-- ─── DONE ────────────────────────────────────────────────────
-- After running this SQL:
-- 1. Go to Authentication → Users → Create your admin user
-- 2. Fill in your .env.local with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
-- 3. Update NEXT_PUBLIC_WHATSAPP_NUMBER with your WhatsApp number (e.g. 923001234567)
-- 4. Run: npm run dev
