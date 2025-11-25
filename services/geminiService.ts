import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    metrics: {
      type: Type.OBJECT,
      properties: {
        aggressionScore: { type: Type.NUMBER, description: "0-100 score indicating aggression/pressure level" },
        hesitationScore: { type: Type.NUMBER, description: "0-100 score indicating submissiveness/hesitation" },
        confidenceScore: { type: Type.NUMBER, description: "0-100 score indicating confidence/assertiveness" },
        empathyScore: { type: Type.NUMBER, description: "0-100 score indicating empathy/understanding" },
      },
      required: ["aggressionScore", "hesitationScore", "confidenceScore", "empathyScore"],
    },
    keywords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phrase: { type: Type.STRING, description: "The specific word or phrase detected" },
          category: { type: Type.STRING, enum: ["Aggressive", "Hesitant", "Neutral", "Positive"] },
          score: { type: Type.NUMBER, description: "Severity score 1-10 (10 being highest risk)" },
          suggestion: { type: Type.STRING, description: "Actionable advice to improve this specific phrase (in Thai)" },
        },
        required: ["phrase", "category", "score", "suggestion"],
      },
    },
    overallFeedback: { type: Type.STRING, description: "Strategic summary of the tone (in Thai)" },
    improvedVersion: { type: Type.STRING, description: "A rewritten version of the text that balances the tone perfectly (in Thai)" },
  },
  required: ["metrics", "keywords", "overallFeedback", "improvedVersion"],
};

export const analyzeTone = async (text: string): Promise<AnalysisResult> => {
  if (!text || text.trim().length === 0) {
    throw new Error("กรุณาระบุข้อความที่ต้องการวิเคราะห์");
  }

  const model = "gemini-2.5-flash";
  const prompt = `
    Act as "Nexus Negotiator", a world-class communication and negotiation expert.
    Analyze the following text for tone, specifically focusing on "Aggression/Pressure" vs. "Submission/Hesitation".
    
    The user wants to detect:
    1. Aggressive High Risk words (e.g., demanding, insulting, ultimatums).
    2. Submissive High Risk words (e.g., apologizing unnecessarily, uncertainty, qualifiers).
    
    IMPORTANT: Provide the 'overallFeedback', 'suggestion', and 'improvedVersion' in THAI Language (ภาษาไทย).
    
    Provide a JSON response containing scores, detected keywords, specific feedback, and a better version of the script.
    
    Input Text: "${text}"
  `;

  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.3, // Low temperature for consistent, analytical results
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("ไม่ได้รับข้อมูลตอบกลับจาก AI");
    
    return JSON.parse(resultText) as AnalysisResult;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("เกิดข้อผิดพลาดในการวิเคราะห์ โปรดลองใหม่อีกครั้ง");
  }
};