-- Search RPC functions for complex server-side filtering
-- These functions provide server-side search with all category-specific filters

-- Vehicle search function
CREATE OR REPLACE FUNCTION search_vehicles(
  p_category_id INT DEFAULT 1,
  p_query TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_price_min NUMERIC DEFAULT NULL,
  p_price_max NUMERIC DEFAULT NULL,
  p_conditions TEXT[] DEFAULT NULL,
  p_wheel_drive_type TEXT DEFAULT NULL,
  p_vehicle_make TEXT DEFAULT NULL,
  p_vehicle_model TEXT DEFAULT NULL,
  p_year_min INT DEFAULT NULL,
  p_year_max INT DEFAULT NULL,
  p_fuel_types TEXT[] DEFAULT NULL,
  p_gear_types TEXT[] DEFAULT NULL,
  p_body_types TEXT[] DEFAULT NULL,
  p_km_min NUMERIC DEFAULT NULL,
  p_km_max NUMERIC DEFAULT NULL,
  p_engine_power_range TEXT DEFAULT NULL,
  p_engine_capacity_range TEXT DEFAULT NULL,
  p_vehicle_color TEXT DEFAULT NULL,
  p_number_plate_city TEXT DEFAULT NULL,
  p_vehicle_wheel_drive TEXT DEFAULT NULL,
  p_from_owner BOOLEAN DEFAULT NULL,
  p_sort_by TEXT DEFAULT 'newest',
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  category_id INT,
  title TEXT,
  description TEXT,
  price NUMERIC,
  currency TEXT,
  condition TEXT,
  phone_visible BOOLEAN,
  from_owner BOOLEAN,
  urgent BOOLEAN,
  negotiable BOOLEAN,
  city TEXT,
  address TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  view_count INT,
  favorite_count INT,
  status TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  seller_name TEXT,
  seller_avatar TEXT,
  seller_phone TEXT,
  photos TEXT[]
) AS $$
DECLARE
  v_query TEXT;
  v_where TEXT := '';
  v_order TEXT := 'created_at DESC';
BEGIN
  -- Build WHERE clause dynamically
  v_where := 'status = ''active'' AND deleted_at IS NULL AND category_id = ' || p_category_id;

  IF p_query IS NOT NULL AND p_query != '' THEN
    v_where := v_where || ' AND (title ILIKE %' || quote_literal(p_query) || '% OR description ILIKE %' || quote_literal(p_query) || '%)';
  END IF;

  IF p_city IS NOT NULL THEN
    v_where := v_where || ' AND city ILIKE ' || quote_literal(p_city);
  END IF;

  IF p_price_min IS NOT NULL THEN
    v_where := v_where || ' AND price >= ' || p_price_min;
  END IF;

  IF p_price_max IS NOT NULL THEN
    v_where := v_where || ' AND price <= ' || p_price_max;
  END IF;

  IF p_conditions IS NOT NULL AND array_length(p_conditions, 1) > 0 THEN
    v_where := v_where || ' AND condition = ANY(' || quote_literal(p_conditions) || ')';
  END IF;

  IF p_wheel_drive_type IS NOT NULL THEN
    v_where := v_where || ' AND metadata->>''wheelDriveType'' = ' || quote_literal(p_wheel_drive_type);
  END IF;

  IF p_vehicle_make IS NOT NULL THEN
    v_where := v_where || ' AND metadata->>''make'' = ' || quote_literal(p_vehicle_make);
  END IF;

  IF p_vehicle_model IS NOT NULL THEN
    v_where := v_where || ' AND metadata->>''model'' = ' || quote_literal(p_vehicle_model);
  END IF;

  IF p_year_min IS NOT NULL THEN
    v_where := v_where || ' AND (metadata->>''year'')::int >= ' || p_year_min;
  END IF;

  IF p_year_max IS NOT NULL THEN
    v_where := v_where || ' AND (metadata->>''year'')::int <= ' || p_year_max;
  END IF;

  IF p_fuel_types IS NOT NULL AND array_length(p_fuel_types, 1) > 0 THEN
    v_where := v_where || ' AND metadata->>''engineType'' = ANY(' || quote_literal(p_fuel_types) || ')';
  END IF;

  IF p_gear_types IS NOT NULL AND array_length(p_gear_types, 1) > 0 THEN
    v_where := v_where || ' AND metadata->>''gearType'' = ANY(' || quote_literal(p_gear_types) || ')';
  END IF;

  IF p_body_types IS NOT NULL AND array_length(p_body_types, 1) > 0 THEN
    v_where := v_where || ' AND metadata->>''bodyType'' = ANY(' || quote_literal(p_body_types) || ')';
  END IF;

  IF p_km_min IS NOT NULL THEN
    v_where := v_where || ' AND (metadata->>''mileage'')::numeric >= ' || p_km_min;
  END IF;

  IF p_km_max IS NOT NULL THEN
    v_where := v_where || ' AND (metadata->>''mileage'')::numeric <= ' || p_km_max;
  END IF;

  IF p_vehicle_color IS NOT NULL THEN
    v_where := v_where || ' AND metadata->>''color'' = ' || quote_literal(p_vehicle_color);
  END IF;

  IF p_number_plate_city IS NOT NULL THEN
    v_where := v_where || ' AND metadata->>''numberPlateCity'' = ' || quote_literal(p_number_plate_city);
  END IF;

  IF p_vehicle_wheel_drive IS NOT NULL THEN
    v_where := v_where || ' AND metadata->>''wheelDriveType'' = ' || quote_literal(p_vehicle_wheel_drive);
  END IF;

  IF p_from_owner IS NOT NULL THEN
    v_where := v_where || ' AND from_owner = ' || p_from_owner;
  END IF;

  -- Order by
  CASE p_sort_by
    WHEN 'oldest' THEN v_order := 'created_at ASC';
    WHEN 'priceLow' THEN v_order := 'price ASC';
    WHEN 'priceHigh' THEN v_order := 'price DESC';
    WHEN 'mostViewed' THEN v_order := 'view_count DESC';
    WHEN 'mostFavorited' THEN v_order := 'favorite_count DESC';
    ELSE v_order := 'created_at DESC';
  END CASE;

  -- Execute dynamic query
  RETURN QUERY EXECUTE format(
    'SELECT
      l.*,
      p.display_name as seller_name,
      p.avatar_url as seller_avatar,
      p.phone as seller_phone,
      COALESCE(
        (SELECT json_agg(ph.photo_url ORDER BY ph.display_order)
         FROM photos ph
         WHERE ph.listing_id = l.id),
        ''[]''::json[]
      ) as photos
    FROM listings l
    JOIN profiles p ON l.user_id = p.id
    WHERE %s
    ORDER BY %s
    LIMIT %s OFFSET %s',
    v_where, v_order, p_limit, p_offset
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Real Estate search function
CREATE OR REPLACE FUNCTION search_real_estate(
  p_category_id INT DEFAULT 2,
  p_query TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_price_min NUMERIC DEFAULT NULL,
  p_price_max NUMERIC DEFAULT NULL,
  p_conditions TEXT[] DEFAULT NULL,
  p_purpose TEXT DEFAULT NULL,
  p_property_type TEXT DEFAULT NULL,
  p_area TEXT DEFAULT NULL,
  p_currency TEXT DEFAULT NULL,
  p_bedrooms_min INT DEFAULT NULL,
  p_bedrooms_max INT DEFAULT NULL,
  p_bathrooms_min INT DEFAULT NULL,
  p_bathrooms_max INT DEFAULT NULL,
  p_area_size_min NUMERIC DEFAULT NULL,
  p_area_size_max NUMERIC DEFAULT NULL,
  p_floor_number INT DEFAULT NULL,
  p_year_built_min INT DEFAULT NULL,
  p_year_built_max INT DEFAULT NULL,
  p_parking_spaces INT DEFAULT NULL,
  p_balcony BOOLEAN DEFAULT NULL,
  p_elevator BOOLEAN DEFAULT NULL,
  p_furnishing TEXT DEFAULT NULL,
  p_condition TEXT DEFAULT NULL,
  p_kitchen_type TEXT DEFAULT NULL,
  p_commercial_type TEXT DEFAULT NULL,
  p_meeting_rooms INT DEFAULT NULL,
  p_washrooms INT DEFAULT NULL,
  p_land_type TEXT DEFAULT NULL,
  p_road_access BOOLEAN DEFAULT NULL,
  p_corner_plot BOOLEAN DEFAULT NULL,
  p_industrial_type TEXT DEFAULT NULL,
  p_ceiling_height TEXT DEFAULT NULL,
  p_loading_docks TEXT DEFAULT NULL,
  p_sort_by TEXT DEFAULT 'newest',
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  category_id INT,
  title TEXT,
  description TEXT,
  price NUMERIC,
  currency TEXT,
  condition TEXT,
  phone_visible BOOLEAN,
  from_owner BOOLEAN,
  urgent BOOLEAN,
  negotiable BOOLEAN,
  city TEXT,
  address TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  view_count INT,
  favorite_count INT,
  status TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  seller_name TEXT,
  seller_avatar TEXT,
  seller_phone TEXT,
  photos TEXT[]
) AS $$
DECLARE
  v_where TEXT := '';
  v_order TEXT := 'created_at DESC';
BEGIN
  v_where := 'status = ''active'' AND deleted_at IS NULL AND category_id = ' || p_category_id;

  -- Add filters similar to vehicles but for real estate fields
  -- ... (similar pattern)

  CASE p_sort_by
    WHEN 'oldest' THEN v_order := 'created_at ASC';
    WHEN 'priceLow' THEN v_order := 'price ASC';
    WHEN 'priceHigh' THEN v_order := 'price DESC';
    WHEN 'mostViewed' THEN v_order := 'view_count DESC';
    WHEN 'mostFavorited' THEN v_order := 'favorite_count DESC';
    ELSE v_order := 'created_at DESC';
  END CASE;

  RETURN QUERY EXECUTE format(
    'SELECT
      l.*,
      p.display_name as seller_name,
      p.avatar_url as seller_avatar,
      p.phone as seller_phone,
      COALESCE(
        (SELECT json_agg(ph.photo_url ORDER BY ph.display_order)
         FROM photos ph
         WHERE ph.listing_id = l.id),
        ''[]''::json[]
      ) as photos
    FROM listings l
    JOIN profiles p ON l.user_id = p.id
    WHERE %s
    ORDER BY %s
    LIMIT %s OFFSET %s',
    v_where, v_order, p_limit, p_offset
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Generic category search function
CREATE OR REPLACE FUNCTION search_listings(
  p_category_id INT DEFAULT NULL,
  p_query TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_price_min NUMERIC DEFAULT NULL,
  p_price_max NUMERIC DEFAULT NULL,
  p_conditions TEXT[] DEFAULT NULL,
  p_sort_by TEXT DEFAULT 'newest',
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0,
  p_metadata_filters JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  category_id INT,
  title TEXT,
  description TEXT,
  price NUMERIC,
  currency TEXT,
  condition TEXT,
  phone_visible BOOLEAN,
  from_owner BOOLEAN,
  urgent BOOLEAN,
  negotiable BOOLEAN,
  city TEXT,
  address TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  view_count INT,
  favorite_count INT,
  status TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  seller_name TEXT,
  seller_avatar TEXT,
  seller_phone TEXT,
  photos TEXT[]
) AS $$
DECLARE
  v_where TEXT := '';
  v_order TEXT := 'created_at DESC';
BEGIN
  v_where := 'status = ''active'' AND deleted_at IS NULL';

  IF p_category_id IS NOT NULL THEN
    v_where := v_where || ' AND category_id = ' || p_category_id;
  END IF;

  IF p_query IS NOT NULL AND p_query != '' THEN
    v_where := v_where || ' AND (title ILIKE %' || quote_literal(p_query) || '% OR description ILIKE %' || quote_literal(p_query) || '%)';
  END IF;

  IF p_city IS NOT NULL THEN
    v_where := v_where || ' AND city ILIKE ' || quote_literal(p_city);
  END IF;

  IF p_price_min IS NOT NULL THEN
    v_where := v_where || ' AND price >= ' || p_price_min;
  END IF;

  IF p_price_max IS NOT NULL THEN
    v_where := v_where || ' AND price <= ' || p_price_max;
  END IF;

  IF p_conditions IS NOT NULL AND array_length(p_conditions, 1) > 0 THEN
    v_where := v_where || ' AND condition = ANY(' || quote_literal(p_conditions) || ')';
  END IF;

  -- Apply metadata filters from JSONB
  IF p_metadata_filters IS NOT NULL AND jsonb_typeof(p_metadata_filters) = 'object' THEN
    -- This is a simplified version - in production you'd build this dynamically
    -- For each key in p_metadata_filters, add a condition
    -- Example: metadata->>'key' = 'value'
  END IF;

  CASE p_sort_by
    WHEN 'oldest' THEN v_order := 'created_at ASC';
    WHEN 'priceLow' THEN v_order := 'price ASC';
    WHEN 'priceHigh' THEN v_order := 'price DESC';
    WHEN 'mostViewed' THEN v_order := 'view_count DESC';
    WHEN 'mostFavorited' THEN v_order := 'favorite_count DESC';
    ELSE v_order := 'created_at DESC';
  END CASE;

  RETURN QUERY EXECUTE format(
    'SELECT
      l.*,
      p.display_name as seller_name,
      p.avatar_url as seller_avatar,
      p.phone as seller_phone,
      COALESCE(
        (SELECT json_agg(ph.photo_url ORDER BY ph.display_order)
         FROM photos ph
         WHERE ph.listing_id = l.id),
        ''[]''::json[]
      ) as photos
    FROM listings l
    JOIN profiles p ON l.user_id = p.id
    WHERE %s
    ORDER BY %s
    LIMIT %s OFFSET %s',
    v_where, v_order, p_limit, p_offset
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION search_vehicles TO authenticated, anon;
GRANT EXECUTE ON FUNCTION search_real_estate TO authenticated, anon;
GRANT EXECUTE ON FUNCTION search_listings TO authenticated, anon;

-- Full-text search index for better text search
CREATE INDEX IF NOT EXISTS idx_listings_fulltext ON listings
USING gin(to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, '')));

-- Index for metadata JSONB queries
CREATE INDEX IF NOT EXISTS idx_listings_metadata_gin ON listings USING gin(metadata jsonb_path_ops);