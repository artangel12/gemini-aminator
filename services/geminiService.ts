
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateNextFrameSuggestion = async (currentFrameDataUrl: string, prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: currentFrameDataUrl.split(',')[1],
            },
          },
          { text: `This is an animation frame. Based on the user prompt "${prompt}", describe what should happen in the next frame. Be specific about movement and color changes. Return the description as a detailed instruction for an artist.` }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Frame Suggestion Error:", error);
    return "Could not generate suggestion. Please try again.";
  }
};

export const generateImageFromDescription = async (prompt: string, referenceImage?: string) => {
  try {
    const contents: any[] = [{ text: prompt }];
    if (referenceImage) {
      contents.push({
        inlineData: {
          mimeType: 'image/png',
          data: referenceImage.split(',')[1]
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: contents },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    return null;
  }
};
