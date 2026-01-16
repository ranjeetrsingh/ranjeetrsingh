
import React, { useState } from 'react';
import { Camera, Globe, ChevronDown, Check, Menu, X, Shield, FileText, User, LayoutGrid } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface HeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  onAutoDetect: () => void;
  onOpenLegal: (type: 'privacy' | 'terms' | 'author') => void;
}

const Header: React.FC<HeaderProps> = ({ lang, setLang, onAutoDetect, onOpenLegal }) => {
  const t = TRANSLATIONS[lang];
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const languages = [
    { code: Language.EN, label: 'English' },
    { code: Language.HI, label: 'हिन्दी' },
    { code: Language.ES, label: 'Español' },
    { code: Language.FR, label: 'Français' },
    { code: Language.DE, label: 'Deutsch' },
    { code: Language.ZH, label: '中文' },
    { code: Language.JA, label: '日本語' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-[100]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-[1rem] flex items-center justify-center shadow-xl shadow-indigo-100">
            <LayoutGrid className="text-white w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">{t.title}</h1>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Multi-Tool Hub</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-600 transition-all text-sm font-black text-slate-700 shadow-sm"
              >
                <Globe className="w-4 h-4 text-indigo-500" />
                <span className="uppercase">{lang}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
              </button>

              {isLangOpen && (
                <>
                  <div className="fixed inset-0 z-[-1]" onClick={() => setIsLangOpen(false)} />
                  <div className="absolute right-0 mt-3 w-64 bg-white border border-slate-200 rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-2 space-y-1">
                      <button
                        onClick={() => { onAutoDetect(); setIsLangOpen(false); }}
                        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-indigo-50 rounded-[1.5rem] text-sm font-black text-indigo-600 transition-colors"
                      >
                        <Globe className="w-4 h-4" />
                        {t.autoDetect}
                      </button>
                      <div className="h-px bg-slate-100 my-2 mx-4" />
                      {languages.map((l) => (
                        <button
                          key={l.code}
                          onClick={() => { setLang(l.code); setIsLangOpen(false); }}
                          className={`w-full flex items-center justify-between px-5 py-3 hover:bg-slate-50 rounded-[1.25rem] text-sm font-bold transition-colors ${
                            lang === l.code ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-600'
                          }`}
                        >
                          {l.label}
                          {lang === l.code && <Check className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-600 hover:text-indigo-600 hover:border-indigo-600 transition-all"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <>
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[90]" onClick={() => setIsMenuOpen(false)} />
          <div className="fixed top-24 right-4 md:right-10 w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl z-[100] border border-slate-200 overflow-hidden animate-in slide-in-from-right-10 duration-300">
            <div className="p-4 space-y-2">
              <div className="md:hidden p-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-2">Language</p>
                <div className="grid grid-cols-2 gap-2">
                   {languages.slice(0, 4).map(l => (
                     <button key={l.code} onClick={() => { setLang(l.code); setIsMenuOpen(false); }} className={`p-3 rounded-2xl text-xs font-bold transition-all ${lang === l.code ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600'}`}>
                       {l.label}
                     </button>
                   ))}
                </div>
              </div>

              <div className="p-2 space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-2">Information</p>
                <button 
                  onClick={() => { onOpenLegal('privacy'); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all text-slate-700 font-bold"
                >
                  <Shield size={20} className="text-indigo-600" />
                  {t.privacy}
                </button>
                <button 
                  onClick={() => { onOpenLegal('terms'); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all text-slate-700 font-bold"
                >
                  <FileText size={20} className="text-indigo-600" />
                  {t.terms}
                </button>
                <button 
                  onClick={() => { onOpenLegal('author'); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all text-slate-700 font-bold"
                >
                  <User size={20} className="text-indigo-600" />
                  {t.author}
                </button>
              </div>
            </div>
            <div className="bg-slate-50 p-6 text-center">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Version 3.0</p>
               <p className="text-xs text-slate-400 font-medium">AI Tools Town • Premium Suite</p>
            </div>
          </div>
        </>
      )}
    </header>
  );
};

export default Header;
