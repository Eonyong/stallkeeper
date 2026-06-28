export type UserRole = 'customer' | 'vendor';

export interface Profile {
  id: string;
  email: string;
  nickname: string;
  role: UserRole;
  created_at: string;
}

export interface Stall {
  id: string;
  vendor_id: string;
  name: string;
  description: string | null;
  category: StallCategory;
  latitude: number;
  longitude: number;
  address: string | null;
  is_open: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  vendor?: Profile;
  menu_items?: MenuItem[];
}

export type StallCategory =
  | 'food'
  | 'dessert'
  | 'drink'
  | 'clothing'
  | 'accessories'
  | 'etc';

export interface MenuItem {
  id: string;
  stall_id: string;
  name: string;
  price: number;
  description: string | null;
  is_sold_out: boolean;
  image_url: string | null;
  order_index: number;
}

export interface Favorite {
  id: string;
  user_id: string;
  stall_id: string;
  created_at: string;
  stall?: Stall;
}

export type ReportStatus = 'pending' | 'approved' | 'rejected';

export interface StallReport {
  id: string;
  reporter_id: string;
  name: string;
  category: StallCategory;
  latitude: number;
  longitude: number;
  address: string | null;
  description: string | null;
  image_urls: string[];
  status: ReportStatus;
  created_at: string;
  reporter?: Profile;
}

export interface Review {
  id: string;
  stall_id: string;
  user_id: string;
  rating: number;
  content: string;
  image_urls: string[];
  created_at: string;
  user?: Profile;
}

export type TabParamList = {
  index: undefined;
  favorites: undefined;
  vendor: undefined;
  profile: undefined;
};
