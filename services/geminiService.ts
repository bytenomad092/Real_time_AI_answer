import { GoogleGenAI } from "@google/genai";
import { SearchResult, GroundingChunk, WebSource } from '../types';

// Initialize the client with the API key from environment variables
// Note: In a real production app, ensure this is handled securely.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchWithGemini = async (query: string): Promise<SearchResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        // Enable Google Search Grounding
        tools: [{ googleSearch: {} }],
        // Force the model to prioritize fresh data
        systemInstruction: "You are a real-time search engine assistant. Your primary goal is to provide the most current and accurate information possible. ALWAYS use the Google Search tool to find the latest data, especially for news, events, prices, and changing topics. Do not rely on your internal training data if recent information is available on the web. Synthesize the search results into a helpful answer.",
      },
    });

    const text = response.text || "No response generated.";
    
    // Extract grounding metadata (sources)
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Map chunks to a cleaner WebSource interface
    const sources = groundingChunks
      .map((chunk: GroundingChunk) => chunk.web)
      .filter((web): web is WebSource => 
        Boolean(web && web.uri && web.title)
      );

    // Remove duplicates based on URI
    const uniqueSources = Array.from(
      new Map<string, WebSource>(sources.map(s => [s.uri, s])).values()
    );

    return {
      text,
      sources: uniqueSources,
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};