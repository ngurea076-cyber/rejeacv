-- Allow unauthenticated inserts for testimonials, banners, templates, and pricing
-- This is needed for the admin dashboard to work without authentication

-- Drop existing policies that require authentication
DROP POLICY IF EXISTS "Allow authenticated full access" ON templates;
DROP POLICY IF EXISTS "Allow authenticated full access" ON testimonials;
DROP POLICY IF EXISTS "Allow authenticated full access" ON banners;
DROP POLICY IF EXISTS "Allow authenticated full access" ON pricing;

-- Allow public full access to all tables (for admin dashboard)
CREATE POLICY "Allow public full access" ON templates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access" ON testimonials FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access" ON banners FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public full access" ON pricing FOR ALL USING (true) WITH CHECK (true);
