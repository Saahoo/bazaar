-- Trust & Safety tables for Bazaar

-- Verification Requests table
CREATE TABLE IF NOT EXISTS public.verification_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('phone', 'email', 'identity', 'business')),
  document_type TEXT CHECK (document_type IN ('national_id', 'passport', 'driving_license', 'business_license')),
  document_front_url TEXT,
  document_back_url TEXT,
  selfie_url TEXT,
  business_name TEXT,
  business_registration_number TEXT,
  business_address TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_requests_user_id ON public.verification_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_requests_status ON public.verification_requests(status);
CREATE INDEX IF NOT EXISTS idx_verification_requests_type ON public.verification_requests(type);

-- Moderation Flags table
CREATE TABLE IF NOT EXISTS public.moderation_flags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  triggered_rules TEXT[] NOT NULL,
  action_taken TEXT NOT NULL CHECK (action_taken IN ('flag', 'hide', 'remove', 'notify_admin')),
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  reviewed BOOLEAN DEFAULT FALSE,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_moderation_flags_listing_id ON public.moderation_flags(listing_id);
CREATE INDEX IF NOT EXISTS idx_moderation_flags_reviewed ON public.moderation_flags(reviewed);

-- Escrow Transactions table
CREATE TABLE IF NOT EXISTS public.escrow_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'AFN',
  platform_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
  seller_amount NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'funded', 'released', 'disputed', 'refunded', 'cancelled')),
  payment_method TEXT,
  payment_reference TEXT,
  dispute_reason TEXT,
  release_conditions JSONB DEFAULT '{"buyer_confirmed": false, "seller_shipped": false, "days_since_funded": 0}'::jsonb,
  funded_at TIMESTAMPTZ,
  released_at TIMESTAMPTZ,
  disputed_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_escrow_transactions_listing_id ON public.escrow_transactions(listing_id);
CREATE INDEX IF NOT EXISTS idx_escrow_transactions_buyer_id ON public.escrow_transactions(buyer_id);
CREATE INDEX IF NOT EXISTS idx_escrow_transactions_seller_id ON public.escrow_transactions(seller_id);
CREATE INDEX IF NOT EXISTS idx_escrow_transactions_status ON public.escrow_transactions(status);

-- Push Subscriptions table (already defined in push migration but included here for completeness)
-- CREATE TABLE IF NOT EXISTS public.push_subscriptions (...);

-- Seller Verification Badges view (computed)
-- Not a table but a computed concept

-- User Reports table (extends existing reports)
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS escrow_id UUID REFERENCES escrow_transactions(id);

-- Transaction history for escrow
CREATE TABLE IF NOT EXISTS public.escrow_transaction_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  escrow_id UUID NOT NULL REFERENCES escrow_transactions(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  performed_by UUID REFERENCES auth.users(id),
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_escrow_history_escrow_id ON public.escrow_transaction_history(escrow_id);

-- Auto-moderation rules configuration
CREATE TABLE IF NOT EXISTS public.moderation_rules_config (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id INT REFERENCES categories(id),
  conditions JSONB NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('flag', 'hide', 'remove', 'notify_admin')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default moderation rules
INSERT INTO public.moderation_rules_config (id, name, category_id, conditions, action, severity, enabled) VALUES
('prohibited_keywords', 'Prohibited Keywords', NULL,
 '{"conditions": [{"field": "title", "operator": "regex", "value": "(?i)(drugs|weapons|illegal|stolen|hack|crack|pirate)"}, {"field": "description", "operator": "regex", "value": "(?i)(drugs|weapons|illegal|stolen|hack|crack|pirate)"}]}',
 'flag', 'high', TRUE),
('suspicious_price', 'Suspicious Price', NULL,
 '{"conditions": [{"field": "price", "operator": "lt", "value": 100}, {"field": "price", "operator": "gt", "value": 1000000000}]}',
 'flag', 'medium', TRUE),
('contact_info_in_description', 'Contact Info in Description', NULL,
 '{"conditions": [{"field": "description", "operator": "regex", "value": "(?i)(whatsapp|telegram|call me|contact me|\\\\d{7,})"}]}',
 'flag', 'low', TRUE),
('empty_description', 'Empty or Too Short Description', NULL,
 '{"conditions": [{"field": "description", "operator": "lt", "value": 20}]}',
 'flag', 'low', TRUE),
('no_photos', 'Listing Without Photos', NULL,
 '{"conditions": []}',
 'flag', 'medium', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on new tables
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_transaction_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_rules_config ENABLE ROW LEVEL SECURITY;

-- RLS Policies for verification_requests
CREATE POLICY "Users can view own verification requests"
  ON public.verification_requests FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own verification requests"
  ON public.verification_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all verification requests"
  ON public.verification_requests FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Admins can update verification requests"
  ON public.verification_requests FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- RLS Policies for moderation_flags
CREATE POLICY "Users can view flags on own listings"
  ON public.moderation_flags FOR SELECT
  USING (EXISTS (SELECT 1 FROM listings l WHERE l.id = moderation_flags.listing_id AND l.user_id = auth.uid()));

CREATE POLICY "Admins can view all moderation flags"
  ON public.moderation_flags FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Admins can update moderation flags"
  ON public.moderation_flags FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- RLS Policies for escrow_transactions
CREATE POLICY "Users can view own escrow transactions"
  ON public.escrow_transactions FOR SELECT
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Buyers can create escrow transactions"
  ON public.escrow_transactions FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Users can update own escrow transactions"
  ON public.escrow_transactions FOR UPDATE
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Admins can view all escrow transactions"
  ON public.escrow_transactions FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Admins can update all escrow transactions"
  ON public.escrow_transactions FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- RLS Policies for escrow_transaction_history
CREATE POLICY "Users can view history for own escrow transactions"
  ON public.escrow_transaction_history FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM escrow_transactions et
    WHERE et.id = escrow_transaction_history.escrow_id
    AND (et.buyer_id = auth.uid() OR et.seller_id = auth.uid())
  ));

CREATE POLICY "Admins can view all escrow history"
  ON public.escrow_transaction_history FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- RLS Policies for moderation_rules_config
CREATE POLICY "Anyone can view moderation rules"
  ON public.moderation_rules_config FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can manage moderation rules"
  ON public.moderation_rules_config FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Function to update updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_verification_request_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_verification_request_updated_at
  BEFORE UPDATE ON public.verification_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_verification_request_updated_at();

CREATE OR REPLACE FUNCTION public.update_moderation_rules_config_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_moderation_rules_config_updated_at
  BEFORE UPDATE ON public.moderation_rules_config
  FOR EACH ROW EXECUTE FUNCTION public.update_moderation_rules_config_updated_at();

-- Function to auto-release escrow after configured days
CREATE OR REPLACE FUNCTION public.auto_release_escrow()
RETURNS VOID AS $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id FROM public.escrow_transactions
    WHERE status = 'funded'
    AND funded_at <= NOW() - INTERVAL '7 days'
    AND release_conditions->>'buyer_confirmed' = 'false'
  LOOP
    UPDATE public.escrow_transactions
    SET status = 'released',
        released_at = NOW(),
        release_conditions = jsonb_set(release_conditions, '{buyer_confirmed}', 'true')
    WHERE id = rec.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update days_since_funded for escrow
CREATE OR REPLACE FUNCTION public.update_escrow_days_since_funded()
RETURNS VOID AS $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id,
           EXTRACT(DAY FROM NOW() - funded_at)::int as days
    FROM public.escrow_transactions
    WHERE status = 'funded'
  LOOP
    UPDATE public.escrow_transactions
    SET release_conditions = jsonb_set(release_conditions, '{days_since_funded}', to_jsonb(rec.days))
    WHERE id = rec.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.auto_release_escrow() TO postgres, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_escrow_days_since_funded() TO postgres, anon, authenticated;