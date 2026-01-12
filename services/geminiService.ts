
import { GoogleGenAI, Type } from "@google/genai";
import { StockData } from "../types";

// Always use named parameter and process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchStockInfo = async (symbol: string): Promise<StockData> => {
  // Using 'gemini-3-flash-preview' for basic text tasks and Q&A.
  const model = "gemini-3-flash-preview"; 
  
  const prompt = `
    Find the LATEST data for ticker "${symbol}" on Yahoo Finance.
    Provide the following details in a clear format:
    - Symbol (uppercase)
    - Company Full Name
    - Current USD price
    - Absolute change
    - Percentage change (as a number, e.g., 1.25)
    - Summary (one concise sentence about recent performance)
  `;

  try {
    // googleSearch grounding is used for real-time market events.
    // GUIDELINE: When using googleSearch, the response.text may not be in JSON format; 
    // do not attempt to parse it as JSON directly.
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const resultText = response.text || "";
    
    // GUIDELINE: Since googleSearch responses should not be parsed as JSON directly, 
    // we use a second pass to structure the validated information into the required schema.
    const extractionResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract the following market data into valid JSON from this text: "${resultText}"
      JSON keys: symbol, companyName, currentPrice, change, changePercent, summary.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            companyName: { type: Type.STRING },
            currentPrice: { type: Type.NUMBER },
            change: { type: Type.NUMBER },
            changePercent: { type: Type.NUMBER },
            summary: { type: Type.STRING },
          },
          required: ["symbol", "companyName", "currentPrice", "change", "changePercent", "summary"],
        },
      },
    });

    const data = JSON.parse(extractionResponse.text || "{}");
    
    const safeData = {
      symbol: data.symbol || symbol.toUpperCase(),
      companyName: data.companyName || "Market Instrument",
      currentPrice: Number(data.currentPrice) || 0,
      change: Number(data.change) || 0,
      changePercent: Number(data.changePercent) || 0,
      summary: data.summary || "Real-time quote active."
    };

    // GUIDELINE: Extract URLs from groundingChunks and list them on the web app.
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
      .filter(Boolean) || [];

    return {
      ...safeData,
      history: [],
      sources,
      lastUpdated: new Date().toLocaleTimeString(),
    };
  } catch (error) {
    console.error(`Fetch error for ${symbol}:`, error);
    return {
      symbol: symbol.toUpperCase(),
      companyName: "Market Sync Pending",
      currentPrice: 0,
      change: 0,
      changePercent: 0,
      summary: "Terminal reconnecting to Yahoo Finance...",
      history: [],
      sources: [],
      lastUpdated: new Date().toLocaleTimeString(),
    };
  }
};
