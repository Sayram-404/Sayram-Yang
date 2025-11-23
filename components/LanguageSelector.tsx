import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGES } from '../utils/translations';

interface LanguageSelectorProps {
  currentLang: LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ currentLang, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="absolute top-6 right-6 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full hover:bg-white/10 transition-all"
      >
        <Globe size={18} className="text-cyan-400" />
        <span className="text-sm font-medium">{LANGUAGES.find(l => l.code === currentLang)?.native}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-[60vh] overflow-y-auto">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                onChange(lang.code);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-white/10 transition-colors ${
                currentLang === lang.code ? 'text-cyan-400 bg-white/5' : 'text-gray-300'
              }`}
            >
              <span className="block font-medium">{lang.native}</span>
              <span className="block text-xs text-gray-500">{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;