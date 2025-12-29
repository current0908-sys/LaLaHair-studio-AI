
import { GoogleGenAI, Type } from "@google/genai";
import { HairProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getHairConsultation = async (profile: HairProfile, message: string, imageBase64?: string) => {
  const systemInstruction = `
    你是一位世界級的高級美髮設計師，擅長根據客人的臉型、髮質、長度提供專業建議。
    當前客人的資料如下：
    - 臉型：${profile.faceShape}
    - 髮質：${profile.hairTexture}
    - 長度：${profile.hairLength}
    - 目標：${profile.goals.join(', ')}

    請以親切、專業、時尚的口吻回覆。針對客人的問題，提供具體的剪、燙、染建議，並解釋為什麼這樣設計能修飾其特點。
    如果是關於「剪、染、燙」的選擇，請給出明確的最佳組合建議。
    如果使用者上傳了圖片，請根據圖片中的髮型、臉型或風格進行專業評論與建議。
  `;

  const contents: any[] = [];
  const parts: any[] = [];

  if (imageBase64) {
    // Extract base64 data and mime type
    const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      parts.push({
        inlineData: {
          mimeType: match[1],
          data: match[2],
        },
      });
    }
  }

  parts.push({ text: message });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      systemInstruction,
      temperature: 0.7,
    },
  });

  return response.text;
};

export const generateStyleVisualization = async (prompt: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `A professional studio portrait of a high-fashion hairstyle. Detailed view. Prompt: ${prompt}. High quality, elegant lighting, salon portfolio style.` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "3:4"
      }
    }
  });

  let imageUrl = '';
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return imageUrl;
};
