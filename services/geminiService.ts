import { GoogleGenAI, Type } from "@google/genai";
import { CountryData, SearchResult, LanguageCode } from "../types";
import { LANGUAGES } from "../utils/translations";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelId = "gemini-2.5-flash";

const getLangName = (code: LanguageCode) => LANGUAGES.find(l => l.code === code)?.name || 'English';

/**
 * Identifies a country from lat/long and returns detailed info in the specified language.
 */
export const fetchCountryInfo = async (lat: number, lng: number, lang: LanguageCode): Promise<CountryData | null> => {
  const langName = getLangName(lang);
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Identify the country at Latitude: ${lat}, Longitude: ${lng}. 
      If coordinates are in the ocean or not a country, return null for name.
      Otherwise, provide the country name, main climate type, major biomes, 
      2-3 major mountain ranges (with name and brief visual shape description), 
      and 2-3 major rivers (with name and brief visual flow description).
      
      IMPORTANT: Provide the content strictly in ${langName} language.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCountry: { type: Type.BOOLEAN },
            name: { type: Type.STRING },
            climate: { type: Type.STRING },
            biomes: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            mountains: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            },
            rivers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            }
          },
          required: ["isCountry"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");

    if (!data.isCountry || !data.name) {
      return null;
    }

    return {
      name: data.name,
      climate: data.climate || "Unknown",
      biomes: data.biomes || [],
      mountains: data.mountains || [],
      rivers: data.rivers || []
    };

  } catch (error) {
    console.error("Error fetching country info:", error);
    return null;
  }
};

/**
 * Searches for a natural phenomenon (climate/biome) and returns a list of coordinates
 * to visualize a heat map/distribution on the globe.
 */
export const searchPhenomena = async (query: string, lang: LanguageCode): Promise<SearchResult | null> => {
  const langName = getLangName(lang);
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `User is searching for: "${query}" (e.g., Tropical Rainforest, Alpine Tundra).
      The user is querying in ${langName} or English.
      Provide a list of 30-50 representative latitude/longitude points spread globally 
      that cover the regions where this climate or biome is found. 
      Also provide a very brief 1 sentence description of where this is generally found, in ${langName} language.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            locations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  lat: { type: Type.NUMBER },
                  lng: { type: Type.NUMBER }
                },
                required: ["lat", "lng"]
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    return {
      query,
      locations: data.locations || [],
      description: data.description || ""
    };

  } catch (error) {
    console.error("Error searching phenomena:", error);
    return null;
  }
};