
import React, { useState } from 'react';
import { Download, Layout, RotateCw, Trash2, ChevronLeft, Grid3X3, FileImage, FileType } from 'lucide-react';
import { Language, PassportSize } from '../types';
import { TRANSLATIONS } from '../constants';
import { generateA4PDF, downloadA4Image } from '../utils/imageUtils';

interface A4PrintPreviewProps {
  lang: Language;
  savedPhotos: string[];
  selectedSize: PassportSize;
  onBack: () => void;
  onDeletePhoto: (index: number) => void;
}

const A4PrintPreview: React.FC<A4PrintPreviewProps> = ({ 
  lang, savedPhotos, selectedSize, onBack, onDeletePhoto 
}) => {
  const t = TRANSLATIONS[lang];
  const [layout, setLayout] = useState<'horizontal' | 'vertical'>('horizontal');
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(4);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format: 'pdf' | 'png' | 'jpg') => {
    if (savedPhotos.length === 0) return;
    setIsExporting(true);
    try {
      if (format === 'pdf') {
        await generateA4PDF(savedPhotos[0], selectedSize, layout, rows * cols);
      } else {
        await downloadA4Image(savedPhotos[0], selectedSize, rows * cols, format);
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-black uppercase text-sm transition-colors"
        >
          <ChevronLeft size={20} />
          {t.back}
        </button>
        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">{t.a4Layout}</h2>
        <div className="w-24" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-12">
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 block">
                {t.photosPerPage} (MAX 5x6)
              </label>
              
              <div className="flex flex-col gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Rows</span>
                    <span>{rows}</span>
                  </div>
                  <input type="range" min="1" max="6" value={rows} onChange={(e) => setRows(parseInt(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Columns</span>
                    <span>{cols}</span>
                  </div>
                  <input type="range" min="1" max="5" value={cols} onChange={(e) => setCols(parseInt(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                
                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-center justify-center gap-2 text-indigo-600 font-black">
                   <Grid3X3 size={20} />
                   {rows} x {cols} = {rows * cols} Photos
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Export Formats</label>
              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={() => handleExport('pdf')} 
                  disabled={savedPhotos.length === 0 || isExporting} 
                  className="flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white py-4 rounded-2xl font-black text-sm transition-all shadow-lg shadow-indigo-100 active:scale-95"
                >
                  <FileType size={18} />
                  DOWNLOAD PDF
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => handleExport('png')} 
                    disabled={savedPhotos.length === 0 || isExporting} 
                    className="flex items-center justify-center gap-3 bg-slate-900 hover:bg-black disabled:bg-slate-100 text-white py-4 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95"
                  >
                    <FileImage size={18} />
                    PNG
                  </button>
                  <button 
                    onClick={() => handleExport('jpg')} 
                    disabled={savedPhotos.length === 0 || isExporting} 
                    className="flex items-center justify-center gap-3 bg-slate-900 hover:bg-black disabled:bg-slate-100 text-white py-4 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95"
                  >
                    <FileImage size={18} />
                    JPG
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">{t.savedPhotos}</h3>
            <div className="grid grid-cols-3 gap-3">
              {savedPhotos.map((photo, i) => (
                <div key={i} className="relative group">
                  <img src={photo} className="w-full aspect-[35/45] object-cover rounded-xl border border-slate-200 shadow-sm" />
                  <button onClick={() => onDeletePhoto(i)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 shadow-lg transition-opacity"><Trash2 size={12} /></button>
                </div>
              ))}
              {savedPhotos.length === 0 && <p className="col-span-3 text-[10px] text-slate-400 text-center py-6 font-bold uppercase tracking-widest">Empty</p>}
            </div>
          </div>
        </div>

        <div className="xl:col-span-3">
          <div className="bg-slate-100 rounded-[3rem] p-12 flex justify-center overflow-hidden border border-slate-200 shadow-inner">
            <div className="bg-white shadow-[0_40px_100px_rgba(0,0,0,0.1)] w-[210mm] min-h-[297mm] p-[10mm] relative origin-top scale-[0.4] md:scale-[0.6] lg:scale-[0.8] xl:scale-[0.95] mb-[-60%] lg:mb-0">
              <div 
                className="grid gap-[5mm] mx-auto justify-center"
                style={{ 
                  gridTemplateColumns: `repeat(${cols}, ${selectedSize.widthMm}mm)`,
                  gridTemplateRows: `repeat(${rows}, ${selectedSize.heightMm}mm)`
                }}
              >
                {Array.from({ length: rows * cols }).map((_, i) => (
                  <div 
                    key={i} 
                    className="border border-slate-100 bg-slate-50 relative"
                    style={{ width: `${selectedSize.widthMm}mm`, height: `${selectedSize.heightMm}mm` }}
                  >
                    {savedPhotos[0] && <img src={savedPhotos[0]} className="w-full h-full object-cover" />}
                    <div className="absolute inset-0 border border-slate-200/20" />
                  </div>
                ))}
              </div>
              <div className="absolute top-4 right-4 text-[10px] font-black text-slate-300 tracking-widest">A4 SHEET PREVIEW • 2480 x 3508 px</div>
            </div>
          </div>
        </div>
      </div>
      {isExporting && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[200]">
           <div className="bg-white p-8 rounded-[2rem] shadow-2xl flex items-center gap-4">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="font-black text-slate-900">Preparing high-resolution export...</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default A4PrintPreview;
