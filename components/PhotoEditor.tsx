
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  ZoomIn, ZoomOut, RotateCcw, Image as ImageIcon, Sparkles, 
  Trash2, Layers, Move, Square, Check, RefreshCw, Eye, Maximize, CheckCircle2, XCircle, Palette, Pipette, Clock
} from 'lucide-react';
import { Language, ImageState, PassportSize } from '../types';
import { TRANSLATIONS, PASSPORT_SIZES } from '../constants';
import { removeBackgroundAI, retouchPhotoAI } from '../services/geminiService';
import { resizeImageForAI } from '../utils/imageUtils';

interface PhotoEditorProps {
  lang: Language;
  imageState: ImageState;
  setImageState: React.Dispatch<React.SetStateAction<ImageState>>;
  selectedSize: PassportSize;
  setSelectedSize: (size: PassportSize) => void;
  autoRemoveBGTrigger?: boolean;
  onBGDecided?: () => void;
  onSave: (url: string) => void;
}

const PhotoEditor: React.FC<PhotoEditorProps> = ({ 
  lang, imageState, setImageState, selectedSize, setSelectedSize, autoRemoveBGTrigger, onBGDecided, onSave 
}) => {
  const t = TRANSLATIONS[lang];
  const [isProcessing, setIsProcessing] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isComparing, setIsComparing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const hasAutoTriggered = useRef(false);

  // Background Color State
  const [bgHue, setBgHue] = useState(210);
  const [bgLightness, setBgLightness] = useState(100);
  const currentBgColor = useMemo(() => `hsl(${bgHue}, 100%, ${bgLightness}%)`, [bgHue, bgLightness]);

  // Border Color State
  const [borderHue, setBorderHue] = useState(0);
  const [borderLightness, setBorderLightness] = useState(0);
  const currentBorderColor = useMemo(() => `hsl(${borderHue}, 100%, ${borderLightness}%)`, [borderHue, borderLightness]);

  // Processing Timer Effect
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

  const fitToFrame = () => {
    if (!imgRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const scaleX = canvas.width / img.width;
    const scaleY = canvas.height / img.height;
    const bestScale = Math.max(scaleX, scaleY) * 1.05;
    
    setImageState(prev => ({
      ...prev,
      zoom: bestScale,
      offset: { x: 0, y: 0 },
      rotation: 0
    }));
  };

  const handleAIAction = async (action: 'bg' | 'retouch') => {
    if (isProcessing) return;
    setIsProcessing(true);
    setTimer(0);
    try {
      const source = imageState.originalUrl;
      if (!source) return;

      // PRE-PROCESS: Shrink image for instant AI performance (512px is perfect for passport photos)
      const optimizedSource = await resizeImageForAI(source, 512);

      let result = '';
      if (action === 'bg') {
        result = await removeBackgroundAI(optimizedSource);
      } else {
        const currentSource = imageState.processedUrl || imageState.originalUrl;
        if (!currentSource) return;
        const optimizedCurrent = await resizeImageForAI(currentSource, 512);
        result = await retouchPhotoAI(optimizedCurrent, imageState.retouchIntensity);
      }
      setImageState(prev => ({ ...prev, processedUrl: result }));
      if (action === 'bg' && onBGDecided) onBGDecided();
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-trigger on mount
  useEffect(() => {
    if (autoRemoveBGTrigger && !hasAutoTriggered.current && imageState.originalUrl) {
      hasAutoTriggered.current = true;
      handleAIAction('bg');
    }
  }, [autoRemoveBGTrigger, imageState.originalUrl]);

  useEffect(() => {
    if (!imageState.processedUrl && !imageState.originalUrl) return;
    const img = new Image();
    img.src = imageState.processedUrl || imageState.originalUrl || '';
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      if (imageState.zoom === 1) fitToFrame();
      renderCanvas();
    };
  }, [imageState.processedUrl, imageState.originalUrl, selectedSize]);

  useEffect(() => {
    setImageState(prev => ({ ...prev, bgColor: currentBgColor, borderColor: currentBorderColor }));
    renderCanvas();
  }, [currentBgColor, currentBorderColor]);

  useEffect(() => {
    renderCanvas();
  }, [imageState.zoom, imageState.offset, imageState.rotation, imageState.borderWidth, imageState.showGuidelines, selectedSize]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imgRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pmm = 300 / 25.4; 
    const w = selectedSize.widthMm * pmm;
    const h = selectedSize.heightMm * pmm;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = currentBgColor;
    ctx.fillRect(0, 0, w, h);

    const drawWidth = imgRef.current.width * imageState.zoom;
    const drawHeight = imgRef.current.height * imageState.zoom;
    const cx = w / 2 + imageState.offset.x;
    const cy = h / 2 + imageState.offset.y;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((imageState.rotation * Math.PI) / 180);
    ctx.drawImage(imgRef.current, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();

    if (imageState.borderWidth > 0) {
      ctx.strokeStyle = currentBorderColor;
      ctx.lineWidth = imageState.borderWidth * 2;
      ctx.strokeRect(0, 0, w, h);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    const scaleFactor = (canvasRef.current?.width || 1) / (canvasRef.current?.offsetWidth || 1);
    setImageState(prev => ({
      ...prev,
      offset: { x: prev.offset.x + dx * scaleFactor, y: prev.offset.y + dy * scaleFactor }
    }));
  };

  const onPointerUp = () => { isDragging.current = false; };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6 max-w-7xl mx-auto flex-1 relative">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="bg-slate-100 rounded-[2.5rem] p-12 flex items-center justify-center relative overflow-hidden min-h-[500px] sm:min-h-[700px] shadow-inner border border-slate-200">
          <div className="relative group cursor-move touch-none">
            {imageState.showGuidelines && (
              <div className="absolute inset-0 pointer-events-none z-10">
                <div className="absolute top-[20%] left-0 right-0 border-t border-red-500/30 border-dashed" />
                <div className="absolute top-[50%] left-0 right-0 border-t border-green-500/40" />
                <div className="absolute top-[80%] left-0 right-0 border-t border-blue-500/30 border-dashed" />
                <div className="absolute top-0 bottom-0 left-[50%] border-l border-black/10" />
              </div>
            )}
            <canvas ref={canvasRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} className="max-w-full h-auto shadow-2xl bg-white ring-8 ring-white/50 rounded-sm" style={{ maxHeight: '80vh' }} />
            {isComparing && imageState.originalUrl && (
              <div className="absolute inset-0 z-20 overflow-hidden bg-white">
                <img src={imageState.originalUrl} className="w-full h-full object-contain" alt="original" />
              </div>
            )}
          </div>

          {isProcessing && (
            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-3xl flex flex-col items-center justify-center z-[100] animate-in fade-in duration-200">
              <div className="bg-white/10 p-12 rounded-[4rem] border border-white/20 shadow-2xl flex flex-col items-center gap-8 min-w-[340px]">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="text-indigo-400 w-8 h-8 animate-pulse" />
                  </div>
                </div>
                
                <div className="text-center space-y-2">
                  <p className="text-white font-black text-3xl tracking-tight">Instant AI Cutout</p>
                  <p className="text-indigo-300 font-bold uppercase text-[10px] tracking-widest animate-pulse">Processing Neural Paths</p>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="flex items-center gap-2 bg-white/10 px-6 py-3 rounded-2xl border border-white/10">
                    <Clock size={16} className="text-indigo-400" />
                    <span className="text-white font-mono text-2xl font-bold">{timer.toFixed(2)}s</span>
                  </div>
                  <p className="text-white/40 text-[9px] font-black uppercase">Real-time Performance</p>
                </div>

                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 animate-progress" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
          )}

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/95 backdrop-blur-xl p-3 rounded-2xl border border-slate-200 shadow-2xl">
            <button title="Zoom In" onClick={() => setImageState(p => ({ ...p, zoom: p.zoom * 1.1 }))} className="p-4 hover:bg-slate-100 rounded-xl text-slate-700 transition-colors"><ZoomIn size={24} /></button>
            <button title="Zoom Out" onClick={() => setImageState(p => ({ ...p, zoom: p.zoom * 0.9 }))} className="p-4 hover:bg-slate-100 rounded-xl text-slate-700 transition-colors"><ZoomOut size={24} /></button>
            <div className="w-[1px] h-10 bg-slate-200 mx-1" />
            <button title="Fit to Frame" onClick={fitToFrame} className="p-4 hover:bg-slate-100 rounded-xl text-indigo-600 transition-colors"><Maximize size={24} /></button>
            <button title="Rotate" onClick={() => setImageState(p => ({ ...p, rotation: (p.rotation + 90) % 360 }))} className="p-4 hover:bg-slate-100 rounded-xl text-slate-700 transition-colors"><RotateCcw size={24} /></button>
            <button title="Original View" onPointerDown={() => setIsComparing(true)} onPointerUp={() => setIsComparing(false)} className="p-4 hover:bg-slate-100 rounded-xl text-slate-700 transition-colors"><Eye size={24} /></button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 flex flex-wrap gap-6 items-center justify-between shadow-xl">
           <div className="flex items-center gap-4">
              <label className="flex items-center gap-3 text-base font-black text-slate-700 uppercase tracking-tighter">
                <Square className="w-5 h-5 text-indigo-600" />
                {t.guidelines}
              </label>
              <button onClick={() => setImageState(p => ({ ...p, showGuidelines: !p.showGuidelines }))} className={`w-16 h-8 rounded-full transition-all relative ${imageState.showGuidelines ? 'bg-indigo-600 shadow-lg shadow-indigo-100' : 'bg-slate-200'}`}>
                <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${imageState.showGuidelines ? 'translate-x-8' : ''}`} />
              </button>
           </div>
           <button onClick={() => { const canvas = canvasRef.current; if (canvas) onSave(canvas.toDataURL('image/png')); }} className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-[1.25rem] font-black text-base transition-all shadow-xl shadow-indigo-100 active:scale-95">
            <Check className="w-6 h-6" /> {t.savePhoto}
           </button>
        </div>
      </div>

      <div className="flex flex-col gap-8 overflow-y-auto custom-scrollbar h-full pr-1">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-8">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.bgColor}</h3>
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase"><span>Hue</span><span>{bgHue}°</span></div>
              <div className="relative h-4 rounded-full" style={{ background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)' }}>
                <input type="range" min="0" max="360" value={bgHue} onChange={(e) => setBgHue(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <div className="absolute top-0 bottom-0 w-2 bg-white ring-2 ring-indigo-600 rounded-full pointer-events-none" style={{ left: `${(bgHue/360)*100}%`, transform: 'translateX(-50%)' }} />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase"><span>Lightness</span><span>{bgLightness}%</span></div>
              <div className="relative h-4 rounded-full" style={{ background: `linear-gradient(to right, black, hsl(${bgHue}, 100%, 50%), white)` }}>
                <input type="range" min="0" max="100" value={bgLightness} onChange={(e) => setBgLightness(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <div className="absolute top-0 bottom-0 w-2 bg-white ring-2 ring-indigo-600 rounded-full pointer-events-none" style={{ left: `${bgLightness}%`, transform: 'translateX(-50%)' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-8">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.border} (Full Custom)</h3>
          <div className="flex flex-col items-center gap-6">
            <div className="w-full h-32 rounded-3xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 flex flex-col items-center justify-center relative overflow-hidden group">
               <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-indigo-600 mb-3 group-hover:scale-110 transition-transform"><Pipette size={24} /></div>
               <div className="absolute inset-x-0 bottom-0 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest text-center">Pick Color</div>
               <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundColor: currentBorderColor }} />
            </div>
            <div className="w-full space-y-6">
              <div>
                <div className="flex justify-between text-[10px] font-black text-slate-500 mb-3 uppercase">
                  <span>{t.thickness}</span>
                  <span className="text-indigo-600 font-bold">{imageState.borderWidth}px</span>
                </div>
                <input type="range" min="0" max="20" value={imageState.borderWidth} onChange={(e) => setImageState(p => ({ ...p, borderWidth: parseInt(e.target.value) }))} className="w-full accent-indigo-600" />
              </div>
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase"><span>Border Hue</span><span>{borderHue}°</span></div>
                  <div className="relative h-3 rounded-full" style={{ background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)' }}>
                    <input type="range" min="0" max="360" value={borderHue} onChange={(e) => setBorderHue(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <div className="absolute top-0 bottom-0 w-2 bg-white ring-2 ring-indigo-600 rounded-full pointer-events-none" style={{ left: `${(borderHue/360)*100}%`, transform: 'translateX(-50%)' }} />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase"><span>Border Lightness</span><span>{borderLightness}%</span></div>
                  <div className="relative h-3 rounded-full" style={{ background: `linear-gradient(to right, black, hsl(${borderHue}, 100%, 50%), white)` }}>
                    <input type="range" min="0" max="100" value={borderLightness} onChange={(e) => setBorderLightness(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <div className="absolute top-0 bottom-0 w-2 bg-white ring-2 ring-indigo-600 rounded-full pointer-events-none" style={{ left: `${borderLightness}%`, transform: 'translateX(-50%)' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">{t.country}</h3>
          <div className="grid grid-cols-2 gap-4">
            {PASSPORT_SIZES.map(size => (
              <button key={size.id} onClick={() => setSelectedSize(size)} className={`p-5 rounded-2xl border-2 transition-all text-left flex flex-col gap-1 ${selectedSize.id === size.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-50 hover:border-slate-200 bg-slate-50/50'}`}>
                <div className="font-black text-sm uppercase tracking-tight">{size.name}</div>
                <div className="text-[10px] font-bold opacity-60">{size.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoEditor;
