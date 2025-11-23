import { LanguageCode } from '../types';

export const LANGUAGES: { code: LanguageCode; name: string; native: string }[] = [
  { code: 'zh-CN', name: 'Chinese (Simplified)', native: '简体中文' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'fr', name: 'French', native: 'Français' },
];

const UI_TEXT: Partial<Record<LanguageCode, any>> = {
  'zh-CN': {
    searchPlaceholder: "搜索例如：'热带雨林'，'温带草原'...",
    analyzing: "正在分析地形...",
    distribution: "分布",
    mainClimate: "主要气候",
    naturalBiomes: "自然带",
    topography: "地形地貌",
    hydrology: "水文特征",
    poweredBy: "由 Google Gemini & React Three Fiber 提供支持",
    errorLocation: "无法获取该位置数据。",
    errorSearch: "搜索失败，请重试。",
    selectLang: "选择语言",
    close: "关闭",
    layerClouds: "实时云图",
    layerWind: "全球风场",
    layerCurrents: "主要洋流",
    layerUV: "紫外线辐射",
    layerTemp: "全球气温",
    layerRadar: "气象雷达",
    layerPressure: "大气压强",
    layerStorm: "雷暴预警",
    layerHumidity: "湿度分布"
  },
  'en': {
    searchPlaceholder: "Search e.g., 'Tropical Rainforest', 'Alpine Tundra'...",
    analyzing: "Analyzing Terrain...",
    distribution: "Distribution",
    mainClimate: "Main Climate",
    naturalBiomes: "Natural Biomes",
    topography: "Topography",
    hydrology: "Hydrology",
    poweredBy: "Powered by Google Gemini & React Three Fiber",
    errorLocation: "Failed to retrieve location data.",
    errorSearch: "Search failed. Please try again.",
    selectLang: "Select Language",
    close: "Close",
    layerClouds: "Cloud Cover",
    layerWind: "Wind Speed",
    layerCurrents: "Ocean Currents",
    layerUV: "UV Index",
    layerTemp: "Temperature",
    layerRadar: "Weather Radar",
    layerPressure: "Atmospheric Pressure",
    layerStorm: "Thunderstorms",
    layerHumidity: "Humidity"
  }
};

export const getUIText = (lang: LanguageCode) => {
  return UI_TEXT[lang] || UI_TEXT['en'];
};