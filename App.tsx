
import React, { useState, useEffect } from 'react';
import { 
  Upload, ShieldCheck, Image as ImageIcon, ArrowRight, Camera, Smartphone, 
  Plus, Globe, Sparkles, X, Layers, CheckCircle2, XCircle, Zap, Shield, Laptop, 
  Monitor, Info, Github, Twitter, Linkedin, ExternalLink, User, LayoutGrid, 
  FileText, ScanFace, Printer, Eraser, Download, FileImage, Shrink
} from 'lucide-react';
import { Language, Step, ImageState, PassportSize } from './types';
import { TRANSLATIONS, PASSPORT_SIZES, BOAST_CONTENT } from './constants';
import Header from './components/Header';
import PhotoEditor from './components/PhotoEditor';
import A4PrintPreview from './components/A4PrintPreview';
import BackgroundRemoverTool from './components/BackgroundRemoverTool';
import ImageCompressorTool from './components/ImageCompressorTool';
import { fileToBase64 } from './utils/imageUtils';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(Language.EN);
  const [step, setStep] = useState<Step>('home');
  const [showPicker, setShowPicker] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | 'author' | null>(null);
  
  const [imageState, setImageState] = useState<ImageState>({
    originalUrl: null,
    processedUrl: null,
    zoom: 1,
    rotation: 0,
    offset: { x: 0, y: 0 },
    bgColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    showGuidelines: true,
    retouchIntensity: 25,
  });
  const [selectedSize, setSelectedSize] = useState<PassportSize>(PASSPORT_SIZES[0]);
  const [savedPhotos, setSavedPhotos] = useState<string[]>([]);

  const autoDetectAll = () => {
    try {
      const locale = navigator.language.toLowerCase();
      const primaryLang = locale.split('-')[0];
      const regionCode = locale.split('-')[1] || primaryLang;
      if (Object.values(Language).includes(primaryLang as Language)) {
        setLang(primaryLang as Language);
      }
      const found = PASSPORT_SIZES.find(s => s.id === regionCode);
      if (found) setSelectedSize(found);
    } catch (e) { console.warn("Auto-detect failed"); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setImageState(prev => ({ 
        ...prev, 
        originalUrl: base64, 
        processedUrl: null,
        zoom: 1,
        offset: { x: 0, y: 0 }
      }));
      setStep(step === 'bg-remover' ? 'bg-remover' : step === 'compressor' ? 'compressor' : 'edit');
      setShowPicker(false);
    }
  };

  const t = TRANSLATIONS[lang];

  const LegalModal = () => {
    if (!legalModal) return null;
    return (
      <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
              {legalModal === 'privacy' && t.privacy}
              {legalModal === 'terms' && t.terms}
              {legalModal === 'author' && t.author}
            </h3>
            <button onClick={() => setLegalModal(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24}/></button>
          </div>
          <div className="p-8 overflow-y-auto flex-1 custom-scrollbar text-slate-600 font-medium leading-relaxed space-y-4">
            {legalModal === 'privacy' && (
              <p>Your privacy is our highest priority. AI Tools Town processes everything locally in your browser.</p>
            )}
            {legalModal === 'terms' && (
              <p>This tool is provided "as-is" for personal use only.</p>
            )}
            {legalModal === 'author' && (
              <p>Built by a Senior Frontend Engineer with Gemini AI expertise.</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900 font-sans">
      <Header 
        lang={lang} 
        setLang={setLang} 
        onAutoDetect={autoDetectAll} 
        onOpenLegal={(type) => setLegalModal(type)} 
      />
      <LegalModal />

      <main className="flex-1 overflow-y-auto relative">
        {step === 'home' && (
          <div className="max-w-7xl mx-auto py-16 px-6 lg:py-24 animate-in fade-in duration-700">
            <div className="text-center mb-20 space-y-6">
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full text-indigo-600 text-sm font-black border border-indigo-100 uppercase tracking-widest">
                  <LayoutGrid size={16} />
                  Tool Marketplace
               </div>
               <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-tight">
                 AI Power at your <span className="text-indigo-600 underline decoration-indigo-200 decoration-8 underline-offset-4">fingertips</span>.
               </h2>
               <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium">
                 A curated suite of professional tools designed to enhance your digital workflow using advanced Gemini 2.5 AI models.
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {/* Tool 1: Passport Generator */}
              <div className="group relative bg-white p-10 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_rgba(79,70,229,0.12)] transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[4rem] -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
                <div className="relative z-10 space-y-8">
                  <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
                    <ScanFace size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 mb-3">AI Passport Generator</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">
                      Convert any selfie into an official passport photo with instant AI background removal and scaling.
                    </p>
                  </div>
                  <button 
                    onClick={() => { setImageState(p => ({ ...p, originalUrl: null, processedUrl: null })); setStep('upload'); }}
                    className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 group-hover:bg-indigo-700 transition-all flex items-center justify-center gap-3"
                  >
                    Open Tool
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>

              {/* Tool 2: Background Remover */}
              <div className="group relative bg-white p-10 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_rgba(16,185,129,0.12)] transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-[4rem] -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
                <div className="relative z-10 space-y-8">
                  <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-100">
                    <Eraser size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 mb-3">AI BG Remover</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">
                      Remove backgrounds from any image instantly. High-quality transparent cutouts for any project.
                    </p>
                  </div>
                  <button 
                    onClick={() => { setImageState(p => ({ ...p, originalUrl: null, processedUrl: null })); setStep('bg-remover'); }}
                    className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-emerald-100 group-hover:bg-emerald-700 transition-all flex items-center justify-center gap-3"
                  >
                    Launch BG Remover
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>

              {/* Tool 3: Image Compressor */}
              <div className="group relative bg-white p-10 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_rgba(249,115,22,0.12)] transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-[4rem] -mr-10 -mt-10 group-hover:scale-110 transition-transform" />
                <div className="relative z-10 space-y-8">
                  <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-orange-100">
                    <Shrink size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 mb-3">AI Image Compressor</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">
                      Reduce image file size to 30kb-40kb without losing dimensions or quality. Perfect for online forms.
                    </p>
                  </div>
                  <button 
                    onClick={() => { setImageState(p => ({ ...p, originalUrl: null, processedUrl: null })); setStep('compressor'); }}
                    className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-orange-100 group-hover:bg-orange-700 transition-all flex items-center justify-center gap-3"
                  >
                    Compress Image
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'upload' && (
          <div className="max-w-7xl mx-auto py-12 px-6 lg:py-24 animate-in slide-in-from-bottom-4 duration-500">
            <button 
              onClick={() => setStep('home')}
              className="mb-10 flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-indigo-600 transition-colors"
            >
              <ArrowRight className="rotate-180" size={16} />
              Return to Hub
            </button>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                <h2 className="text-6xl font-black text-slate-900 tracking-tighter leading-[0.9] sm:text-8xl">
                  Instant <span className="text-indigo-600">Cutout</span>.
                </h2>
                <p className="text-xl text-slate-500 max-w-xl leading-relaxed font-medium">
                  Background removal starts automatically after upload. Fast, precise, and professional.
                </p>
              </div>

              <div className="flex justify-center relative">
                <div className="w-full max-w-[550px] aspect-[4/5] bg-white border-2 border-dashed border-indigo-200 rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center shadow-[0_10px_30px_rgba(79,70,229,0.05)]">
                  <Upload className="w-20 h-20 text-indigo-500 mb-8" strokeWidth={1.5} />
                  <h3 className="text-4xl font-black text-slate-900 mb-4">Upload Your Photo</h3>
                  <p className="text-lg text-slate-500 font-medium mb-12">Click to select and AI will handle the rest instantly</p>
                  <button 
                    onClick={() => setShowPicker(true)}
                    className="bg-[#5c50ee] hover:bg-[#4a40d6] text-white px-12 py-5 rounded-2xl font-bold text-xl shadow-xl shadow-indigo-100 transition-all active:scale-95"
                  >
                    Select Photo
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'bg-remover' && (
          <BackgroundRemoverTool 
            lang={lang} 
            imageState={imageState} 
            setImageState={setImageState} 
            onBack={() => setStep('home')}
          />
        )}

        {step === 'compressor' && (
          <ImageCompressorTool 
            lang={lang}
            imageState={imageState}
            setImageState={setImageState}
            onBack={() => setStep('home')}
          />
        )}

        {step === 'edit' && (
          <div className="flex flex-col h-full animate-in fade-in duration-300">
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <button onClick={() => setStep('upload')} className="flex items-center gap-2 text-sm font-black text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest">
                <ArrowRight className="rotate-180" size={18} />
                {t.back}
              </button>
              <button onClick={() => setStep('preview')} className="flex items-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all uppercase tracking-widest">
                {t.next}
                <ArrowRight size={18} />
              </button>
            </div>
            <PhotoEditor 
              lang={lang} imageState={imageState} setImageState={setImageState}
              selectedSize={selectedSize} setSelectedSize={setSelectedSize}
              autoRemoveBGTrigger={true}
              onSave={(url) => { setSavedPhotos(prev => [url, ...prev]); setStep('preview'); }}
            />
          </div>
        )}

        {step === 'preview' && (
          <A4PrintPreview 
            lang={lang} savedPhotos={savedPhotos} selectedSize={selectedSize}
            onBack={() => setStep('edit')}
            onDeletePhoto={(i) => setSavedPhotos(prev => prev.filter((_, idx) => idx !== i))}
          />
        )}
      </main>

      {showPicker && (
        <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl relative">
            <button onClick={() => setShowPicker(false)} className="absolute top-8 right-8 p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} /></button>
            <h3 className="text-3xl font-black text-slate-900 mb-10 pr-8 tracking-tighter uppercase">Select Source</h3>
            <div className="grid grid-cols-2 gap-6">
              <label className="flex flex-col items-center gap-4 p-10 rounded-[2.5rem] bg-slate-50 border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer group">
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                <div className="p-5 bg-white rounded-3xl shadow-sm text-slate-400 group-hover:text-indigo-600 transition-colors"><Camera size={40} /></div>
                <span className="font-black text-slate-900 uppercase text-xs tracking-widest">Capture</span>
              </label>
              <label className="flex flex-col items-center gap-4 p-10 rounded-[2.5rem] bg-slate-50 border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer group">
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                <div className="p-5 bg-white rounded-3xl shadow-sm text-slate-400 group-hover:text-indigo-600 transition-colors"><Smartphone size={40} /></div>
                <span className="font-black text-slate-900 uppercase text-xs tracking-widest">Gallery</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
