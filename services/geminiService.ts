
import { GoogleGenAI } from "@google/genai";

// Ensure strict adherence to SDK guidelines for initialization
const getAIInstance = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Requests a transparent cutout of the subject.
 * Optimized for extreme speed with the Flash model.
 */
export const removeBackgroundAI = async (base64Image: string): Promise<string> => {
  const ai = getAIInstance();
  // Using a model and prompt tuned for fastest response
  const prompt = `Transparent PNG cutout. Fast.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: prompt }
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from AI");
  } catch (error) {
    console.error("AI Background Removal Error:", error);
    throw error;
  }
};

export const retouchPhotoAI = async (base64Image: string, intensity: number): Promise<string> => {
  const ai = getAIInstance();
  const prompt = `Subtle professional retouching. Intensity: ${intensity}%. Official passport style.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: prompt }
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from AI");
  } catch (error) {
    console.error("AI Retouching Error:", error);
    throw error;
  }
};
