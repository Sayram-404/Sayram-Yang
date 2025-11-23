import React, { useState, useCallback } from 'react';
import Globe3D from './components/Globe3D';
import InfoPanel from './components/InfoPanel';
import SearchBar from './components/SearchBar';
import LanguageSelector from './components/LanguageSelector';
import Sidebar from './components/Sidebar';
import { fetchCountryInfo, searchPhenomena } from './services/geminiService';
import { CountryData, SearchResult, LanguageCode, MapLayer } from './types';
import { getUIText } from './utils/translations';
import { Loader2, AlertCircle } from 'lucide-react';
import { Loader } from '@react-three/drei';

const App: React.FC = () => {
  const [language, setLanguage] = useState<LanguageCode>('zh-CN');
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [activeLayers, setActiveLayers] = useState<MapLayer[]>([]);
  
  const [isLoadingCountry, setIsLoadingCountry] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = getUIText(language);

  const handleGlobeClick = useCallback(async (lat: number, lng: number) => {
    setError(null);
    setSearchResult(null); 
    setIsLoadingCountry(true);
    
    try {
      const data = await fetchCountryInfo(lat, lng, language);
      if (data) {
        setSelectedCountry(data);
      } else {
        setSelectedCountry(null);
      }
    } catch (e) {
      setError(t.errorLocation);
    } finally {
      setIsLoadingCountry(false);
    }
  }, [language, t.errorLocation]);

  const handleSearch = useCallback(async (query: string) => {
    setError(null);
    setSelectedCountry(null);
    setIsSearching(true);

    try {
      const result = await searchPhenomena(query, language);
      setSearchResult(result);
    } catch (e) {
      setError(t.errorSearch);
    } finally {
      setIsSearching(false);
    }
  }, [language, t.errorSearch]);

  const toggleLayer = (layer: MapLayer) => {
    setActiveLayers(prev => {
      if (prev.includes(layer)) {
        return prev.filter(l => l !== layer);
      } else {
        return [...prev, layer];
      }
    });
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Globe3D 
          onGlobeClick={handleGlobeClick} 
          searchResult={searchResult}
          isAnalyzing={isLoadingCountry}
          isPaused={!!selectedCountry}
          activeLayers={activeLayers}
          language={language}
        />
      </div>
      
      {/* Texture Loading Indicator */}
      <Loader containerStyles={{ background: 'black' }} innerStyles={{ background: 'rgba(255,255,255,0.1)', width: '200px', height: '4px' }} barStyles={{ background: '#06b6d4', height: '4px' }} dataInterpolation={(p) => `Loading ${p.toFixed(0)}%`} initialState={(active) => active} />

      {/* UI Layer */}
      <LanguageSelector currentLang={language} onChange={setLanguage} />
      <SearchBar onSearch={handleSearch} isSearching={isSearching} placeholder={t.searchPlaceholder} />
      
      {/* Sidebar Layers */}
      <Sidebar activeLayers={activeLayers} onToggleLayer={toggleLayer} labels={t} />

      {/* Floating Indicators */}
      {isLoadingCountry && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20 flex flex-col items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-500 blur-lg opacity-50 animate-pulse"></div>
            <div className="relative bg-black/80 backdrop-blur-md border border-cyan-500/50 p-4 rounded-2xl flex items-center gap-3 shadow-2xl">
              <Loader2 className="text-cyan-400 animate-spin" size={24} />
              <span className="text-cyan-100 font-mono text-sm">{t.analyzing}</span>
            </div>
          </div>
        </div>
      )}

      {/* Search Result Toast */}
      {searchResult && !isLoadingCountry && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 w-[90%] max-w-lg">
          <div className="bg-black/70 backdrop-blur-md border border-pink-500/30 p-4 rounded-xl shadow-lg shadow-pink-900/20 animate-in slide-in-from-bottom-5">
            <h3 className="text-pink-400 font-bold text-sm uppercase tracking-wider mb-1">
              {t.distribution}: {searchResult.query}
            </h3>
            <p className="text-gray-300 text-sm">{searchResult.description}</p>
            <button 
              onClick={() => setSearchResult(null)}
              className="absolute top-2 right-2 text-gray-500 hover:text-white"
            >
              <AlertCircle size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div className="absolute bottom-8 right-8 z-30 bg-red-900/80 backdrop-blur border border-red-500/50 text-red-200 px-4 py-2 rounded-lg animate-bounce">
          {error}
        </div>
      )}

      {/* Details Panel */}
      {selectedCountry && (
        <InfoPanel 
          data={selectedCountry} 
          onClose={() => setSelectedCountry(null)}
          labels={t}
        />
      )}
      
      {/* Footer Credit */}
      <div className="absolute bottom-4 right-4 z-0 text-white/10 text-xs pointer-events-none">
        {t.poweredBy}
      </div>
    </div>
  );
};

export default App;