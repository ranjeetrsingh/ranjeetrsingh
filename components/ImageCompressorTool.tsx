
import React, { useState, useRef, useEffect } from 'react';
import { Upload, ArrowRight, Shrink, Download, RefreshCw, CheckCircle2, FileImage, Sparkles, Clock, X, Info } from 'lucide-react';
import { Language, ImageState } from '../types';
import { fileToBase64 } from '../utils/imageUtils';

interface ImageCompressorToolProps {
  lang: Language;
  imageState: ImageState;
  setImageState: React.Dispatch<React.SetStateAction<ImageState>>;
  onBack: () => void;
}

const ImageCompressorTool: React.FC<ImageCompressorToolProps> = ({ lang, imageState, setImageState, onBack }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [targetSize, setTargetSize] = useState<number>(40); // Target in KB
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = async (base64: string, targetKB: number) => {
    setIsProcessing(true);
    try {
      const img = new Image();
      img.src = base64;
      await new Promise((resolve) => img.onload = resolve);

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context failed');
      ctx.drawImage(img, 0, 0);

      let quality = 0.9;
      let compressedData = '';
      let currentSizeKB = 0;

      // Iterative compression to hit target size (binary search or step down)
      for (let i = 0; i < 10; i++) {
        compressedData = canvas.toDataURL('image/jpeg', quality);
        currentSizeKB = Math.round((compressedData.length * (3 / 4)) / 1024);
        
        if (currentSizeKB <= targetKB) break;
        quality -= 0.1;
        if (quality < 0.1) break;
      }

      setCompressedSize(currentSizeKB);
      setImageState(prev => ({ ...prev, originalUrl: base64, processedUrl: compressedData }));
    } catch (err) {
      console.error('Compression failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalSize(Math.round(file.size / 1024));
      const base64 = await fileToBase64(file);
      compressImage(base64, targetSize);
    }
  };

  const handleDownload = () => {
    if (!imageState.processedUrl) return;
    const link = document.createElement('a');
    link.download = `compressed-${targetSize}kb.jpg`;
    link.href = imageState.processedUrl;
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 lg:py-24 animate-in fade-in duration-500 min-h-[80vh] flex flex-col">
      <div className="flex items-center justify-between mb-16">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-orange-600 transition-colors"
        >
          <ArrowRight className="rotate-180" size={16} />
          Back to Hub
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-100">
             <Shrink size={20} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">AI IMAGE COMPRESSOR</h2>
        </div>
      </div>

      {!imageState.processedUrl && !isProcessing ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="max-w-2xl space-y-10">
            <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-none mb-6">
              Smart <span className="text-orange-600">Compression</span>.
            </h1>
            <p className="text-xl text-slate-500 font-medium">
              Reduce any image to 30-50KB instantly while preserving exact dimensions and clarity.
            </p>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-6">
               <div className="flex justify-between items-center text-sm font-black uppercase tracking-widest text-slate-400">
                  <span>Target Size</span>
                  <span className="text-orange-600">{targetSize} KB</span>
               </div>
               <div className="flex gap-4">
                  {[20, 30, 40, 50, 100].map(val => (
                    <button 
                      key={val}
                      onClick={() => setTargetSize(val)}
                      className={`flex-1 py-3 rounded-2xl font-black text-xs transition-all ${targetSize === val ? 'bg-orange-600 text-white shadow-lg shadow-orange-100' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                    >
                      {val}KB
                    </button>
                  ))}
               </div>
            </div>
            
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => { e.preventDefault(); setDragActive(false); const file = e.dataTransfer.files[0]; if(file) { setOriginalSize(Math.round(file.size/1024)); fileToBase64(file).then(b => compressImage(b, targetSize)); }}}
              className={`w-full max-w-[600px] aspect-video mx-auto bg-white border-4 border-dashed rounded-[3rem] flex flex-col items-center justify-center transition-all cursor-pointer group hover:shadow-2xl hover:shadow-orange-100/50 ${dragActive ? 'border-orange-500 bg-orange-50' : 'border-orange-100 hover:border-orange-500'}`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
              <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Upload size={40} strokeWidth={1.5} />
              </div>
              <p className="text-2xl font-black text-slate-900 mb-2">Select Image to Shrink</p>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">High quality maintained</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden flex items-center justify-center">
            {isProcessing ? (
              <div className="flex flex-col items-center gap-6 py-20">
                 <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                 <p className="text-slate-900 font-black text-xl">Compressing...</p>
              </div>
            ) : (
              <div className="w-full space-y-8 animate-in zoom-in-95 duration-500">
                <div className="aspect-video bg-slate-50 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-100">
                  <img src={imageState.processedUrl || ''} className="max-w-full max-h-full object-contain" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Original</p>
                      <p className="text-2xl font-black text-slate-900">{originalSize} KB</p>
                   </div>
                   <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100">
                      <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Compressed</p>
                      <p className="text-2xl font-black text-orange-600">~{compressedSize} KB</p>
                   </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-10 py-10">
            <div className="space-y-4">
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter">Small size, Big Impact</h3>
              <p className="text-slate-500 font-medium text-lg">Your image has been optimized for the smallest possible file size while keeping all dimensions identical to the original.</p>
            </div>

            <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
               <Info className="text-blue-500 shrink-0" size={24} />
               <p className="text-sm text-blue-700 font-medium">The compressor uses advanced JPEG encoding to hit your target of <b>{targetSize}KB</b>. Dimensions remain 100% untouched.</p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={handleDownload}
                disabled={isProcessing}
                className="w-full bg-slate-900 hover:bg-black text-white p-8 rounded-[2rem] flex items-center justify-between transition-all shadow-xl active:scale-95 disabled:opacity-50 group"
              >
                <div className="flex flex-col items-start">
                   <p className="font-black text-xl">Download Optimized</p>
                   <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">JPG Format • High Compression</p>
                </div>
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 transition-colors">
                   <Download size={28} />
                </div>
              </button>
              
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => { setImageState(p => ({ ...p, originalUrl: null, processedUrl: null })); fileInputRef.current?.click(); }}
                  className="flex items-center justify-center gap-3 py-5 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black text-xs hover:border-orange-500 transition-all uppercase tracking-widest"
                >
                  <RefreshCw size={18} />
                  New Image
                </button>
                <button 
                  onClick={onBack}
                  className="flex items-center justify-center gap-3 py-5 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black text-xs hover:border-orange-500 transition-all uppercase tracking-widest"
                >
                  Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageCompressorTool;
