export type LanguageCode = 'zh-CN' | 'en' | 'es' | 'hi' | 'ar' | 'pt' | 'bn' | 'ru' | 'ja' | 'fr';

export type MapLayer = 'clouds' | 'wind' | 'currents' | 'uv' | 'temp' | 'radar' | 'pressure' | 'storm' | 'humidity';

export interface GeographicPoint {
  lat: number;
  lng: number;
  label?: string;
}

export interface City {
  names: Partial<Record<LanguageCode, string>> & { en: string };
  lat: number;
  lng: number;
}

export interface FeatureVisual {
  name: string;
  description: string;
  coordinates?: GeographicPoint; // Approximate center
}

export interface CountryData {
  name: string;
  climate: string;
  biomes: string[];
  mountains: FeatureVisual[];
  rivers: FeatureVisual[];
}

export interface SearchResult {
  query: string;
  locations: GeographicPoint[];
  description: string;
}

export interface ClickPayload {
  lat: number;
  lng: number;
}