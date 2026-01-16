
export enum Language {
  EN = 'en',
  HI = 'hi',
  ES = 'es',
  FR = 'fr',
  DE = 'de',
  ZH = 'zh',
  JA = 'ja'
}

export interface PassportSize {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  label: string;
}

export interface ImageState {
  originalUrl: string | null;
  processedUrl: string | null;
  zoom: number;
  rotation: number;
  offset: { x: number; y: number };
  bgColor: string;
  borderWidth: number;
  borderColor: string;
  showGuidelines: boolean;
  retouchIntensity: number;
}

export type Step = 'home' | 'upload' | 'edit' | 'preview' | 'print' | 'bg-remover' | 'compressor';

export interface Translation {
  title: string;
  upload: string;
  dragDrop: string;
  edit: string;
  preview: string;
  print: string;
  back: string;
  next: string;
  download: string;
  guidelines: string;
  bgRemove: string;
  retouch: string;
  intensity: string;
  revert: string;
  bgColor: string;
  border: string;
  thickness: string;
  color: string;
  compare: string;
  original: string;
  edited: string;
  savePhoto: string;
  savedPhotos: string;
  a4Layout: string;
  horizontal: string;
  vertical: string;
  photosPerPage: string;
  privacyNote: string;
  country: string;
  processing: string;
  autoDetect: string;
  privacy: string;
  terms: string;
  author: string;
  about: string;
}
