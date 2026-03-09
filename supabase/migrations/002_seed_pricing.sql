-- Seed pricing data for CV and Portfolio (Cover Letters are FREE)
-- Run this script to populate the pricing table

-- Insert CV pricing (KES 100)
INSERT INTO pricing (category, basic, standard, premium, created_at, updated_at)
VALUES ('cv', 100, 100, 100, NOW(), NOW())
ON CONFLICT (category) DO UPDATE SET
  basic = 100,
  standard = 100,
  premium = 100,
  updated_at = NOW();

-- Insert Portfolio pricing (KES 200)
INSERT INTO pricing (category, basic, standard, premium, created_at, updated_at)
VALUES ('portfolio', 200, 200, 200, NOW(), NOW())
ON CONFLICT (category) DO UPDATE SET
  basic = 200,
  standard = 200,
  premium = 200,
  updated_at = NOW();

-- Insert Cover pricing (will be marked as free in UI, but keep record)
INSERT INTO pricing (category, basic, standard, premium, created_at, updated_at)
VALUES ('cover', 0, 0, 0, NOW(), NOW())
ON CONFLICT (category) DO UPDATE SET
  basic = 0,
  standard = 0,
  premium = 0,
  updated_at = NOW();
