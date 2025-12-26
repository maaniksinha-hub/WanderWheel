
export interface UserPreferences {
  originPlace: string;
  originCountry: string;
  startDate: string;
  endDate: string;
  intention: string;
  budget: string;
  isInternational: boolean;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  shortDescription: string;
  category: string;
  visaNote?: string;
}

export interface TravelOption {
  method: string;
  duration: string;
  estimatedCost: string;
  details: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MediaItem {
  title: string;
  type: 'Movie' | 'Show' | 'Video';
  language: 'Hindi' | 'English' | 'Both';
  context: string;
}

export interface DestinationDetail {
  title: string;
  heroImage: string;
  imageKeywords: string[];
  content: string; // Markdown formatted
  topHighlights: string[];
  travelTips: string[];
  visaStatus: string;
  bestTimeToVisit: string;
  travelOptions: TravelOption[];
  overallBudget: string;
  currency: string;
  budgetBreakdown: {
    stay: string;
    food: string;
    activities: string;
  };
  mediaSpotlight: MediaItem[];
  sourceUrls?: string[];
  mapsLinks?: GroundingSource[];
}

export type AppStep = 'welcome' | 'setup' | 'generating' | 'wheel' | 'blog';
