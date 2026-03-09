-- Add new fields to banners table for offer conditions
ALTER TABLE banners ADD COLUMN IF NOT EXISTS condition TEXT DEFAULT 'everyone';
ALTER TABLE banners ADD COLUMN IF NOT EXISTS button_name TEXT;
ALTER TABLE banners ADD COLUMN IF NOT EXISTS offer_price NUMERIC DEFAULT 0;

-- Update existing banners with default values
UPDATE banners SET 
  condition = COALESCE(condition, 'everyone'),
  button_name = COALESCE(button_name, 'Get Offer'),
  offer_price = COALESCE(offer_price, 0)
WHERE condition IS NULL OR button_name IS NULL OR offer_price IS NULL;
