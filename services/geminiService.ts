
import { GoogleGenAI, Type } from "@google/genai";
import { UserPreferences, Destination, DestinationDetail } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateDestinations = async (prefs: UserPreferences): Promise<Destination[]> => {
  const prompt = `Act as a savvy, world-class travel curator WHO LIVES IN ${prefs.originPlace}, ${prefs.originCountry}. 
  You are advising a fellow local resident who wants to travel. 
  You understand local currency value, popular regional getaways, and the typical travel preferences of someone from ${prefs.originPlace}.

  User Profile:
  - Origin: ${prefs.originPlace}, ${prefs.originCountry}
  - Travel Dates: ${prefs.startDate} to ${prefs.endDate}
  - Vibe/Intention: ${prefs.intention}
  - Total Budget: ${prefs.budget}
  - Preference: ${prefs.isInternational ? 'International Adventures' : 'Local Explorations within ' + prefs.originCountry}

  TASK: Suggest exactly 12 diverse travel destinations that fit this budget and vibe from a local resident's point of view.
  Consider ease of transport from ${prefs.originPlace} and how well the budget stretches in these locations.
  
  Provide exactly 12 items in JSON format.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            country: { type: Type.STRING },
            shortDescription: { type: Type.STRING },
            category: { type: Type.STRING },
            visaNote: { type: Type.STRING }
          },
          required: ["id", "name", "country", "shortDescription", "category"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Failed to parse destinations", e);
    return [];
  }
};

export const getDestinationDetail = async (
  destination: Destination, 
  prefs: UserPreferences
): Promise<DestinationDetail> => {
  const prompt = `Create a high-end travel guide for ${destination.name}, ${destination.country}.
  The traveler is from ${prefs.originPlace}, ${prefs.originCountry}.
  
  MANDATORY TASKS:
  1. IMAGES: Provide exactly 12 highly specific image search keywords. These MUST be destination landscapes, cityscapes, or specific landmarks found in ${destination.name}. No generic travel stock.
  2. CINEMATIC SPOTLIGHT: Find exactly 5 popular movies, TV shows, or viral videos (Bollywood/Hindi or Hollywood/English) filmed in ${destination.name}. Provide their titles and why they are relevant to this location.
  3. TRAVEL LOGISTICS: Best route from ${prefs.originPlace} and estimated costs in ${prefs.originCountry} currency.
  4. TOP PLACES: Identify 8 specific points of interest from Google Maps.

  Response in JSON format. Use Gemini 2.5 Flash for high-quality grounding.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }, { googleMaps: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          currency: { type: Type.STRING },
          imageKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "12 specific destination landscape/landmark keywords" },
          content: { type: Type.STRING, description: "Detailed blog post in Markdown" },
          topHighlights: { type: Type.ARRAY, items: { type: Type.STRING } },
          travelTips: { type: Type.ARRAY, items: { type: Type.STRING } },
          visaStatus: { type: Type.STRING },
          bestTimeToVisit: { type: Type.STRING },
          travelOptions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                method: { type: Type.STRING },
                duration: { type: Type.STRING },
                estimatedCost: { type: Type.STRING },
                details: { type: Type.STRING }
              }
            }
          },
          overallBudget: { type: Type.STRING },
          budgetBreakdown: {
            type: Type.OBJECT,
            properties: {
              stay: { type: Type.STRING },
              food: { type: Type.STRING },
              activities: { type: Type.STRING }
            }
          },
          mediaSpotlight: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["Movie", "Show", "Video"] },
                language: { type: Type.STRING, enum: ["Hindi", "English", "Both"] },
                context: { type: Type.STRING, description: "Short description of the scene or filming relevance" }
              }
            }
          }
        },
        required: ["title", "content", "imageKeywords", "mediaSpotlight"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sourceUrls = chunks
      .filter(chunk => chunk.web)
      .map(chunk => chunk.web?.uri)
      .filter((uri): uri is string => !!uri);

    const mapsLinks = chunks
      .filter(chunk => chunk.maps)
      .map(chunk => ({
        title: chunk.maps?.title || "View on Maps",
        uri: chunk.maps?.uri || ""
      }))
      .filter(link => !!link.uri);
    
    return {
      ...data,
      sourceUrls: Array.from(new Set(sourceUrls)),
      mapsLinks: mapsLinks
    };
  } catch (e) {
    console.error("JSON Parsing Error:", e, response.text);
    throw new Error("Failed to load destination details");
  }
};
