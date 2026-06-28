export const COLORS = {
  primary: '#F97316',      // orange - 노점상 따뜻한 이미지
  primaryDark: '#EA580C',
  secondary: '#FED7AA',
  background: '#FFFBF5',
  surface: '#FFFFFF',
  text: '#1C1917',
  textSecondary: '#78716C',
  border: '#E7E5E4',
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  open: '#22C55E',         // 영업중
  closed: '#94A3B8',       // 영업종료
};

export const FONTS = {
  regular: 'DotGothic16-Regular',  // 8-bit 느낌 폰트
};

export const MAP_INITIAL_REGION = {
  latitude: 37.5665,     // 서울 중심
  longitude: 126.9780,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export const STALL_CATEGORIES = [
  { key: 'food', label: '음식', emoji: '🍢' },
  { key: 'dessert', label: '디저트', emoji: '🍡' },
  { key: 'drink', label: '음료', emoji: '🧋' },
  { key: 'clothing', label: '의류', emoji: '👕' },
  { key: 'accessories', label: '액세서리', emoji: '💍' },
  { key: 'etc', label: '기타', emoji: '🛍️' },
] as const;
