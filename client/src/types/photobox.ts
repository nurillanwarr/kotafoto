export type LayoutId = 'single-1' | 'strip-2' | 'strip-3' | 'strip-4' | 'grid-4' | 'grid-6';

export interface LayoutPreset {
  id: LayoutId;
  name: string;
  badge: string;
  shots: number;
  cols: number;
  rows: number;
  photoAspect: number;
  description: string;
}

export type FilterId =
  | 'normal'
  | 'bw'
  | 'vintage'
  | 'warm'
  | 'cool'
  | 'soft'
  | 'retro'
  | 'vivid';

export interface FilterPreset {
  id: FilterId;
  name: string;
  cssFilter: string;
  previewGradient: string;
}

export type FramePattern =
  | 'none'
  | 'custom-png'
  | 'theater'
  | 'movie'
  | 'airmail'
  | 'hunnie'
  | 'candy'
  | 'gingham'
  | 'lace'
  | 'checker'
  | 'notebook'
  | 'newspaper'
  | 'film'
  | 'chrome'
  | 'denim'
  | 'matcha'
  | 'disco'
  | 'birthday'
  | 'botanical'
  | 'obsidian';

export interface FrameTheme {
  id: string;
  name: string;
  category: 'Signature' | 'Cute' | 'Retro' | 'Minimal';
  tag?: string;
  bg: string;
  text: string;
  accent: string;
  pattern: FramePattern;
  gradient?: [string, string];
  overlayUrl?: string;
  layoutId?: LayoutId;
  isCustomAdmin?: boolean;
}

export interface StickerItem {
  id: string;
  content: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
}

export interface StripRecord {
  id: string;
  imageUrl: string;
  gifUrl: string | null;
  layout: LayoutId;
  filter: FilterId;
  frameName: string;
  caption: string;
  isPublic: boolean;
  mode: 'solo' | 'multiplayer';
  likes: number;
  createdAt: string;
}
