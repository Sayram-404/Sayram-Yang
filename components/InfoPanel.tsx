import React from 'react';
import { CountryData } from '../types';
import { X, Mountain, Waves, ThermometerSun, Sprout } from 'lucide-react';

interface InfoPanelProps {
  data: CountryData;
  onClose: () => void;
  labels: any;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ data, onClose, labels }) => {
  return (
    <div className="absolute right-4 top-20 w-80 sm:w-96 max-h-[80vh] overflow-y-auto bg-black/70 backdrop-blur-xl border border-white/10 rounded-2xl text-white shadow-2xl shadow-cyan-900/20 p-6 transition-all animate-in slide-in-from-right-10 duration-500">
      
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
          {data.name}
        </h2>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-full transition-colors"
          title={labels.close}
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-6">
        {/* Climate */}
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-2 mb-2 text-cyan-300">
            <ThermometerSun size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wider">{labels.mainClimate}</h3>
          </div>
          <p className="text-gray-200 leading-relaxed">{data.climate}</p>
        </div>

        {/* Biomes */}
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-2 mb-2 text-green-400">
            <Sprout size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wider">{labels.naturalBiomes}</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.biomes.map((biome, i) => (
              <span key={i} className="text-xs bg-green-900/30 text-green-200 px-2 py-1 rounded-full border border-green-500/20">
                {biome}
              </span>
            ))}
          </div>
        </div>

        {/* Mountains */}
        <div>
          <div className="flex items-center gap-2 mb-3 text-indigo-300">
            <Mountain size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wider">{labels.topography}</h3>
          </div>
          <div className="space-y-3">
            {data.mountains.length > 0 ? data.mountains.map((mt, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-indigo-500/30">
                <h4 className="font-medium text-indigo-200">{mt.name}</h4>
                <p className="text-xs text-gray-400 mt-1">{mt.description}</p>
              </div>
            )) : <span className="text-sm text-gray-500 italic">--</span>}
          </div>
        </div>

        {/* Rivers */}
        <div>
          <div className="flex items-center gap-2 mb-3 text-blue-300">
            <Waves size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wider">{labels.hydrology}</h3>
          </div>
          <div className="space-y-3">
            {data.rivers.length > 0 ? data.rivers.map((riv, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-blue-500/30">
                <h4 className="font-medium text-blue-200">{riv.name}</h4>
                <p className="text-xs text-gray-400 mt-1">{riv.description}</p>
              </div>
            )) : <span className="text-sm text-gray-500 italic">--</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoPanel;