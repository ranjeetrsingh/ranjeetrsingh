
import { PassportSize, Translation, Language } from './types';

export const PASSPORT_SIZES: PassportSize[] = [
  { id: 'in', name: 'India', widthMm: 35, heightMm: 45, label: '35x45 mm' },
  { id: 'us', name: 'USA', widthMm: 50.8, heightMm: 50.8, label: '2x2 inch' },
  { id: 'eu', name: 'Europe', widthMm: 35, heightMm: 45, label: '35x45 mm' },
  { id: 'gb', name: 'UK', widthMm: 35, heightMm: 45, label: '35x45 mm' },
  { id: 'id', name: 'ID Card', widthMm: 30, heightMm: 40, label: '30x40 mm' },
];

export const BOAST_CONTENT = [
  {
    title: "Neural Background Removal",
    desc: "Our edge-aware AI detects every strand of hair for a studio-quality transparent cutout in milliseconds."
  },
  {
    title: "Biometric Face Alignment",
    desc: "Built-in intelligence ensures your eyes, nose, and chin align perfectly with international ICAO standards."
  },
  {
    title: "Skin-Tone Preservation",
    desc: "Unlike generic filters, our AI preserves natural skin textures while removing minor shadows and blemishes."
  },
  {
    title: "A4 Print Layout Engine",
    desc: "Automatically tile your photos for standard A4 printing. Save hundreds on professional photo booth costs."
  }
];

const baseEn: Translation = {
  title: 'AI Tools Town',
  upload: 'Upload Photo',
  dragDrop: 'Choose Source',
  edit: 'Edit Photo',
  preview: 'Preview',
  print: 'Print / Export',
  back: 'Back',
  next: 'Next',
  download: 'Download PDF',
  guidelines: 'Guidelines',
  bgRemove: 'AI Background Removal',
  retouch: 'AI Smart Retouch',
  intensity: 'Intensity',
  revert: 'Revert',
  bgColor: 'Background',
  border: 'Border',
  thickness: 'Thickness',
  color: 'Color',
  compare: 'Compare',
  original: 'Original',
  edited: 'Edited',
  savePhoto: 'Save Photo',
  savedPhotos: 'Saved Photos',
  a4Layout: 'A4 Layout',
  horizontal: 'Horizontal',
  vertical: 'Vertical',
  photosPerPage: 'Grid Size',
  privacyNote: 'Your photos are processed securely in the browser. We never see your data.',
  country: 'Region Standard',
  processing: 'AI is thinking...',
  autoDetect: 'Auto Detect Region',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  author: 'About Author',
  about: 'About App'
};

export const TRANSLATIONS: Record<Language, Translation> = {
  [Language.EN]: baseEn,
  [Language.HI]: {
    ...baseEn,
    title: 'एआई टूल्स टाउन',
    upload: 'फोटो अपलोड करें',
    dragDrop: 'स्रोत चुनें',
    edit: 'फोटो संपादित करें',
    preview: 'पूर्वावलोकन',
    print: 'प्रिंट / एक्सपोर्ट',
    back: 'पीछे',
    next: 'आगे',
    download: 'पीडीएफ डाउनलोड करें',
    guidelines: 'दिशानिर्देश',
    bgRemove: 'एआई बैकग्राउंड रिमूवल',
    retouch: 'एआई स्मार्ट टचअप',
    bgColor: 'पृष्ठभूमि',
    border: 'बॉर्डर',
    thickness: 'मोटाई',
    color: 'रंग',
    compare: 'तुलना',
    original: 'असली',
    edited: 'संपादित',
    savePhoto: 'फोटो सेव करें',
    savedPhotos: 'सेव की गई फोटो',
    a4Layout: 'A4 लेआउट',
    horizontal: 'क्षैतिज',
    vertical: 'लंबवत',
    photosPerPage: 'ग्रिड आकार',
    privacyNote: 'आपकी तस्वीरें सुरक्षित रूप से संसाधित की जाती हैं और सर्वर पर स्टोर नहीं होती हैं।',
    country: 'क्षेत्र मानक',
    processing: 'एआई काम कर रहा है...',
    autoDetect: 'क्षेत्र स्वतः पता लगाएं',
    privacy: 'गोपनीयता नीति',
    terms: 'नियम और शर्तें',
    author: 'लेखक के बारे में',
    about: 'ऐप के बारे में'
  },
  [Language.ES]: {
    ...baseEn,
    title: 'AI Tools Town',
    upload: 'Subir Foto',
    edit: 'Editar Foto',
    preview: 'Vista Previa',
    back: 'Volver',
    next: 'Siguiente',
    download: 'Descargar PDF',
    processing: 'La IA está pensando...',
    autoDetect: 'Detectar región automáticamente',
    privacy: 'Política de Privacidad',
    terms: 'Términos de Servicio',
    author: 'Sobre el Autor'
  },
  [Language.FR]: {
    ...baseEn,
    title: 'AI Tools Town',
    upload: 'Charger une Photo',
    edit: 'Modifier la Photo',
    preview: 'Aperçu',
    back: 'Retour',
    next: 'Suivant',
    download: 'Télécharger le PDF',
    processing: 'L\'IA réfléchit...',
    autoDetect: 'Détecter la région',
    privacy: 'Confidentialité',
    terms: 'Conditions d\'utilisation',
    author: 'À propos de l\'auteur'
  },
  [Language.DE]: {
    ...baseEn,
    title: 'AI Tools Town',
    upload: 'Foto Hochladen',
    edit: 'Foto Bearbeiten',
    preview: 'Vorschau',
    back: 'Zurück',
    next: 'Weiter',
    download: 'PDF Herunterladen',
    processing: 'KI denkt nach...',
    autoDetect: 'Region automatisch erkennen',
    privacy: 'Datenschutz',
    terms: 'AGB',
    author: 'Über den Autor'
  },
  [Language.ZH]: {
    ...baseEn,
    title: 'AI 工具城',
    upload: '上传照片',
    edit: '编辑照片',
    preview: '预览',
    back: '返回',
    next: '下一步',
    download: '下载 PDF',
    processing: 'AI 正在思考...',
    autoDetect: '自动检测地区',
    privacy: '隐私政策',
    terms: '服务条款',
    author: '关于作者'
  },
  [Language.JA]: {
    ...baseEn,
    title: 'AI ツールタウン',
    upload: '写真をアップロード',
    edit: '写真を編集',
    preview: 'プレビュー',
    back: '戻る',
    next: '次へ',
    download: 'PDFをダウンロード',
    processing: 'AIが考えています...',
    autoDetect: '地域を自動検出',
    privacy: 'プライバシーポリシー',
    terms: '利用規約',
    author: '著者について'
  }
};
