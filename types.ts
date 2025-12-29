
export interface HairProfile {
  faceShape: string;
  hairTexture: string;
  hairLength: string;
  goals: string[];
}

export interface ServicePrice {
  id: string;
  label: string;
  price: number;
  icon: string;
}

export interface ServiceSelection {
  cut: boolean;
  color: boolean;
  perm: boolean;
  treatment: boolean;
  notes: string;
}

export interface StylistMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface GalleryItem {
  id: string | number;
  imageUrl: string;
  title: string;
  description: string;
  category: 'cut' | 'color' | 'perm';
}
