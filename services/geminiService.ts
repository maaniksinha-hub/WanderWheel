
import { GoogleGenAI, Type } from "@google/genai";
import { UserPreferences, Destination, DestinationDetail } from "../types";

const getApiKey = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing VITE_GEMINI_API_KEY. Add it to .env.local and restart the dev server.');
  }
  return apiKey;
};

const getClient = () => new GoogleGenAI({ apiKey: getApiKey() });

const buildFallbackDetail = (destination: Destination, prefs: UserPreferences): DestinationDetail => {
  const title = `${destination.name}, ${destination.country}`;
  const travelStyle = prefs.intention || 'a memorable, low-stress trip';
  return {
    title,
    currency: "Local currency",
    imageKeywords: [
      `${destination.name} skyline`,
      `${destination.name} landmark`,
      `${destination.name} old town`,
      `${destination.name} street scene`,
      `${destination.name} viewpoint`,
      `${destination.name} river`,
      `${destination.name} market`,
      `${destination.name} architecture`,
      `${destination.name} sunset`,
      `${destination.name} culture`,
      `${destination.name} food`,
      `${destination.name} night lights`,
    ],
    content: `## ${title}\n\nGemini is temporarily rate-limited, so this guide is being generated from the destination data already available in the app.\n\n${destination.name} is a strong fit for ${travelStyle}. Use this as a solid planning baseline, then refresh later for a fully AI-grounded version when quota is available.`,
    topHighlights: [
      `${destination.name} main viewpoint`,
      `${destination.name} old quarter`,
      `${destination.name} local food district`,
      `${destination.name} cultural landmark`,
      `${destination.name} best sunset spot`,
    ],
    travelTips: [
      "Check local weather before booking.",
      "Keep your arrival and departure dates flexible if possible.",
      "Book key transport and lodging early for better pricing.",
    ],
    visaStatus: "Check current entry rules before travel.",
    bestTimeToVisit: "The best time depends on weather and peak-season crowds.",
    travelOptions: [
      {
        method: "Flight + transfer",
        duration: "Varies by route",
        estimatedCost: "Check live fares",
        details: "Use your preferred flight search and compare airport transfer options once you book."
      },
      {
        method: "Train / bus / ferry",
        duration: "Varies by route",
        estimatedCost: "Check live fares",
        details: "If there is a regional rail or coach connection, it may be the more budget-friendly option."
      }
    ],
    overallBudget: "Budget estimate unavailable right now",
    budgetBreakdown: {
      stay: "Not available",
      food: "Not available",
      activities: "Not available"
    },
    mediaSpotlight: [
      {
        title: `${destination.name} travel inspiration`,
        type: "Video",
        language: "Both",
        context: `Use this destination as inspiration while Gemini quota is limited.`
      }
    ],
    sourceUrls: [],
    mapsLinks: []
  };
};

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

  const response = await getClient().models.generateContent({
    model: "gemini-3.1-flash-lite",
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
    const results = JSON.parse(response.text || '[]');
    if (!Array.isArray(results)) throw new Error('Gemini returned an invalid destination list.');
    return results.filter((item): item is Destination =>
      typeof item?.id === 'string' &&
      typeof item?.name === 'string' &&
      typeof item?.country === 'string' &&
      typeof item?.shortDescription === 'string' &&
      typeof item?.category === 'string'
    );
  } catch (e) {
    console.error("Failed to parse destinations", e);
    throw new Error('Gemini returned an invalid destination list.');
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

  Response in JSON format. Use Google Search and Google Maps grounding where it improves accuracy.`;

  let response;
  try {
    response = await getClient().models.generateContent({
      // Gemini only supports structured output with built-in tools on Gemini 3 series models.
      model: "gemini-3.1-flash-lite",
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
          required: [
            "title", "currency", "imageKeywords", "content", "topHighlights",
            "travelTips", "visaStatus", "bestTimeToVisit", "travelOptions",
            "overallBudget", "budgetBreakdown", "mediaSpotlight"
          ]
        }
      }
    });
  } catch (error) {
    console.warn("Gemini detail request failed, using fallback guide.", error);
    return buildFallbackDetail(destination, prefs);
  }

  try {
    const data = JSON.parse(response.text || '{}') as DestinationDetail;
    if (!data.title || !data.content || !Array.isArray(data.imageKeywords) || !Array.isArray(data.mediaSpotlight)) {
      throw new Error('Gemini returned an incomplete destination guide.');
    }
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
      imageKeywords: data.imageKeywords.slice(0, 12),
      topHighlights: Array.isArray(data.topHighlights) ? data.topHighlights : [],
      travelTips: Array.isArray(data.travelTips) ? data.travelTips : [],
      travelOptions: Array.isArray(data.travelOptions) ? data.travelOptions : [],
      budgetBreakdown: data.budgetBreakdown || { stay: 'Not available', food: 'Not available', activities: 'Not available' },
      sourceUrls: Array.from(new Set(sourceUrls)),
      mapsLinks: mapsLinks
    };
  } catch (e) {
    console.error("JSON Parsing Error:", e, response.text);
    return buildFallbackDetail(destination, prefs);
  }
};
