import React from 'react';
import { Layers, Cloud, Wind, Waves, Sun, Thermometer, Radio, BarChart3, CloudLightning, Droplets } from 'lucide-react';
import { MapLayer } from '../types';

interface SidebarProps {
  activeLayers: MapLayer[];
  onToggleLayer: (layer: MapLayer) => void;
  labels: any;
}

const Sidebar: React.FC<SidebarProps> = ({ activeLayers, onToggleLayer, labels }) => {
  const layers: { id: MapLayer; icon: React.ElementType; label: string; color: string }[] = [
    { id: 'clouds', icon: Cloud, label: labels.layerClouds, color: 'text-white' },
    { id: 'humidity', icon: Droplets, label: labels.layerHumidity, color: 'text-blue-200' },
    { id: 'wind', icon: Wind, label: labels.layerWind, color: 'text-blue-400' },
    { id: 'temp', icon: Thermometer, label: labels.layerTemp, color: 'text-red-400' },
    { id: 'radar', icon: Radio, label: labels.layerRadar, color: 'text-green-400' },
    { id: 'storm', icon: CloudLightning, label: labels.layerStorm, color: 'text-yellow-300' },
    { id: 'pressure', icon: BarChart3, label: labels.layerPressure, color: 'text-purple-300' },
    { id: 'currents', icon: Waves, label: labels.layerCurrents, color: 'text-cyan-400' },
    { id: 'uv', icon: Sun, label: labels.layerUV, color: 'text-orange-400' },
  ];

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
      <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-2 shadow-2xl">
        <div className="flex items-center justify-center p-2 mb-2 border-b border-white/10 text-gray-400">
          <Layers size={20} />
        </div>
        <div className="flex flex-col gap-2">
          {layers.map((layer) => {
            const Icon = layer.icon;
            const isActive = activeLayers.includes(layer.id);
            return (
              <button
                key={layer.id}
                onClick={() => onToggleLayer(layer.id)}
                className={`relative group p-3 rounded-lg transition-all duration-200 ${
                  isActive ? 'bg-white/20 shadow-[0_0_15px_rgba(0,255,255,0.3)]' : 'hover:bg-white/10 text-gray-500'
                }`}
                title={layer.label}
              >
                <Icon size={22} className={isActive ? layer.color : ''} />
                
                {/* Active Indicator Dot */}
                {isActive && (
                  <span className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-current ${layer.color}`} />
                )}

                {/* Tooltip */}
                <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2 py-1 bg-black/80 text-xs text-white rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-white/10">
                  {layer.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;