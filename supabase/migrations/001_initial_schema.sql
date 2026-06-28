-- 프로필 테이블 (Supabase Auth와 연동)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nickname TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('customer', 'vendor')),
  push_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 노점상 테이블
CREATE TABLE stalls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'etc'
    CHECK (category IN ('food', 'dessert', 'drink', 'clothing', 'accessories', 'etc')),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT,
  is_open BOOLEAN NOT NULL DEFAULT FALSE,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 메뉴 아이템 테이블
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stall_id UUID NOT NULL REFERENCES stalls(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  description TEXT,
  is_sold_out BOOLEAN NOT NULL DEFAULT FALSE,
  image_url TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 즐겨찾기 테이블
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stall_id UUID NOT NULL REFERENCES stalls(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, stall_id)
);

-- 인덱스
CREATE INDEX stalls_vendor_id_idx ON stalls(vendor_id);
CREATE INDEX stalls_is_open_idx ON stalls(is_open);
CREATE INDEX stalls_location_idx ON stalls(latitude, longitude);
CREATE INDEX favorites_user_id_idx ON favorites(user_id);
CREATE INDEX menu_items_stall_id_idx ON menu_items(stall_id);

-- Row Level Security 활성화
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE stalls ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- profiles 정책
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- stalls 정책
CREATE POLICY "Stalls are viewable by everyone"
  ON stalls FOR SELECT USING (true);

CREATE POLICY "Vendors can insert their own stalls"
  ON stalls FOR INSERT
  WITH CHECK (auth.uid() = vendor_id);

CREATE POLICY "Vendors can update their own stalls"
  ON stalls FOR UPDATE
  USING (auth.uid() = vendor_id);

CREATE POLICY "Vendors can delete their own stalls"
  ON stalls FOR DELETE
  USING (auth.uid() = vendor_id);

-- menu_items 정책
CREATE POLICY "Menu items are viewable by everyone"
  ON menu_items FOR SELECT USING (true);

CREATE POLICY "Vendors can manage their menu items"
  ON menu_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM stalls
      WHERE stalls.id = menu_items.stall_id
      AND stalls.vendor_id = auth.uid()
    )
  );

-- favorites 정책
CREATE POLICY "Users can view own favorites"
  ON favorites FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own favorites"
  ON favorites FOR ALL USING (auth.uid() = user_id);

-- updated_at 자동 갱신 트리거
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER stalls_updated_at
  BEFORE UPDATE ON stalls
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
