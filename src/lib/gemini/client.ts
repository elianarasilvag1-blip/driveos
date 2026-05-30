import { GoogleGenAI } from "@google/genai";
import { getGoogleApiKey } from "@/lib/gemini/config";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: getGoogleApiKey() });
  }
  return cachedClient;
}
