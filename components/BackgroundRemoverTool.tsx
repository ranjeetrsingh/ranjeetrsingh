
import React, { useState, useEffect, useRef } from 'react';
import { Upload, ArrowRight, Clock, Sparkles, RefreshCw, Download, CheckCircle2, FileImage, Image as ImageIcon, X, Eraser } from 'lucide-react';
import { Language, ImageState } from '../types';
import { removeBackgroundAI } from '../services/geminiService';
import { resizeImageForAI, fileToBase64 } from '../utils/imageUtils';

interface BackgroundRemoverToolProps {
  lang: Language;
  imageState: ImageState;
  setImageState: React.Dispatch<React.SetStateAction<ImageState>>;
  onBack: () => void;
}

const BackgroundRemoverTool: React.FC<BackgroundRemoverToolProps> = ({ lang, imageState, setImageState, onBack }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [timer, setTimer] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Timer Effect
  useEffect(() => {
    let interval: any;
    if (isProcessing) {
      const startTime = Date.now();
      interval = setInterval(() => {
        setTimer((Date.now() - startTime) / 1000);
      }, 10);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const processImage = async (base64: string) => {
    setIsProcessing(true);
    setTimer(0);
    try {
      // EXTREME SPEED: Use 512px for the AI payload to ensure sub-5 second response
      const optimized = await resizeImageForAI(base64, 512);
      const result = await removeBackgroundAI(optimized);
      setImageState(prev => ({ ...prev, originalUrl: base64, processedUrl: result }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      processImage(base64);
    }
  };

  const handleDownload = (format: 'png' | 'jpg') => {
    if (!imageState.processedUrl) return;
    
    if (format === 'png') {
      const link = document.createElement('a');
      link.download = 'cutout.png';
      link.href = imageState.processedUrl;
      link.click();
    } else {
      // Draw on white background for JPG
      const img = new Image();
      img.src = imageState.processedUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          const link = document.createElement('a');
          link.download = 'cutout.jpg';
          link.href = canvas.toDataURL('image/jpeg', 0.95);
          link.click();
        }
      };
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 lg:py-24 animate-in fade-in duration-500 min-h-[80vh] flex flex-col">
      <div className="flex items-center justify-between mb-16">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-emerald-600 transition-colors"
        >
          <ArrowRight className="rotate-180" size={16} />
          Back to Hub
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
             <Eraser size={20} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">AI BG REMOVER</h2>
        </div>
      </div>

      {!imageState.processedUrl && !isProcessing ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="max-w-2xl space-y-8">
            <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-none mb-10">
              Remove BG <span className="text-emerald-600">Instantly</span>.
            </h1>
            <p className="text-xl text-slate-500 font-medium">
              Upload any image and let our AI create a studio-quality cutout in seconds.
            </p>
            
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => { e.preventDefault(); setDragActive(false); const file = e.dataTransfer.files[0]; if(file) fileToBase64(file).then(processImage); }}
              className={`mt-12 w-full max-w-[600px] aspect-video mx-auto bg-white border-4 border-dashed rounded-[3rem] flex flex-col items-center justify-center transition-all cursor-pointer group hover:shadow-2xl hover:shadow-emerald-100/50 ${dragActive ? 'border-emerald-500 bg-emerald-50' : 'border-emerald-100 hover:border-emerald-500'}`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
              <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Upload size={40} strokeWidth={1.5} />
              </div>
              <p className="text-2xl font-black text-slate-900 mb-2">Drag & Drop Image</p>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">Supported: JPG, PNG, WEBP</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
            {/* Checkerboard background for transparency preview */}
            <div className="absolute inset-8 rounded-2xl overflow-hidden z-0" style={{ backgroundImage: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px' }} />
            
            <div className="relative z-10 w-full aspect-square flex items-center justify-center">
              {isProcessing ? (
                <div className="flex flex-col items-center gap-6">
                   <div className="relative">
                      <div className="w-20 h-20 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center text-emerald-500">
                        <Sparkles size={24} className="animate-pulse" />
                      </div>
                   </div>
                   <div className="text-center">
                      <p className="text-slate-900 font-black text-2xl mb-1">Removing Background</p>
                      <div className="flex items-center justify-center gap-2 bg-slate-900 text-white px-4 py-1.5 rounded-full">
                        <Clock size={14} className="text-emerald-400" />
                        <span className="font-mono text-lg font-bold">{timer.toFixed(2)}s</span>
                      </div>
                   </div>
                </div>
              ) : (
                <img src={imageState.processedUrl || ''} className="max-w-full max-h-full object-contain drop-shadow-2xl animate-in zoom-in-95 duration-500" />
              )}
            </div>

            {imageState.processedUrl && !isProcessing && (
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur text-white px-6 py-3 rounded-2xl flex items-center gap-4 text-xs font-black uppercase tracking-widest animate-in slide-in-from-bottom-4 duration-700">
                <CheckCircle2 className="text-emerald-400" size={16} />
                Done in {timer.toFixed(2)}s
              </div>
            )}
          </div>

          <div className="space-y-10 py-10">
            <div className="space-y-4">
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter">Your Cutout is Ready</h3>
              <p className="text-slate-500 font-medium text-lg">High-precision AI has successfully isolated the subject. You can now download the image in multiple formats.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={() => handleDownload('png')}
                disabled={isProcessing}
                className="group bg-slate-900 hover:bg-black text-white p-8 rounded-[2rem] flex flex-col gap-6 transition-all shadow-xl active:scale-95 disabled:opacity-50"
              >
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 transition-colors"><Download size={24} /></div>
                <div className="text-left">
                  <p className="font-black text-lg">Download PNG</p>
                  <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Transparency Preserved</p>
                </div>
              </button>
              
              <button 
                onClick={() => handleDownload('jpg')}
                disabled={isProcessing}
                className="group bg-white border border-slate-200 hover:border-emerald-600 p-8 rounded-[2rem] flex flex-col gap-6 transition-all shadow-xl shadow-slate-100 active:scale-95 disabled:opacity-50"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all"><FileImage size={24} /></div>
                <div className="text-left">
                  <p className="font-black text-lg">Download JPG</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">White Background</p>
                </div>
              </button>
            </div>

            <div className="pt-10 border-t border-slate-100 flex flex-wrap gap-4">
              <button 
                onClick={() => { setImageState(p => ({ ...p, originalUrl: null, processedUrl: null })); fileInputRef.current?.click(); }}
                className="flex items-center gap-3 px-8 py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-sm hover:bg-emerald-100 transition-all uppercase tracking-widest"
              >
                <RefreshCw size={18} />
                Process Another
              </button>
              <button 
                onClick={onBack}
                className="flex items-center gap-3 px-8 py-4 text-slate-400 rounded-2xl font-black text-sm hover:text-slate-900 transition-all uppercase tracking-widest"
              >
                Return to Hub
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BackgroundRemoverTool;
