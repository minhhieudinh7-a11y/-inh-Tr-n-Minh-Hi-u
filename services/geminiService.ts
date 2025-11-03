
import { GoogleGenAI, Type } from "@google/genai";
import { ForensicStep } from '../types';
import { ATTACK_KINDS, GEMINI_MODEL_NAME, SYSTEM_INSTRUCTION, SYSTEM_INSTRUCTION_IDENTIFY_ATTACK, JSON_RESPONSE_SCHEMA } from '../constants';

const parseGeminiResponse = (responseText: string): ForensicStep[] => {
  try {
    const jsonStr = responseText.trim();
    // Gemini sometimes wraps JSON in markdown code blocks. Attempt to extract if so.
    if (jsonStr.startsWith('```json') && jsonStr.endsWith('```')) {
      const cleanedJsonStr = jsonStr.substring(7, jsonStr.length - 3).trim();
      return JSON.parse(cleanedJsonStr);
    }
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to parse Gemini response as JSON:", e);
    // Fallback if parsing fails, try to split by common markers if it's plain text
    return [{ title: "Lỗi phân tích phản hồi", detail: responseText }];
  }
};

export const identifyAttackKind = async (situation: string): Promise<string | null> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined. Please ensure it's set in your environment.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: situation,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_IDENTIFY_ATTACK,
        temperature: 0.2, // Keep temperature low for more deterministic classification
        topP: 0.9,
        topK: 1, // Only consider the most probable token
      },
    });

    const identifiedText = response.text?.trim();
    if (!identifiedText) {
      return null;
    }

    // Check if the identified text matches any known attack display names
    const matchedAttack = Object.values(ATTACK_KINDS).find(
      (attack) => attack.displayName.toLowerCase() === identifiedText.toLowerCase()
    );

    return matchedAttack ? matchedAttack.displayName : null;

  } catch (error) {
    console.error("Error calling Gemini API for attack identification:", error);
    throw new Error(`Failed to identify attack kind: ${error instanceof Error ? error.message : String(error)}`);
  }
};


export const getForensicSteps = async (attackDisplayName: string): Promise<ForensicStep[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined. Please ensure it's set in your environment.");
  }

  // Create a new GoogleGenAI instance for each call to ensure the latest API key is used
  // and to avoid race conditions if the key is updated externally.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `Cung cấp các bước điều tra pháp y cho kiểu tấn công: "${attackDisplayName}".`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: JSON_RESPONSE_SCHEMA,
        temperature: 0.7, // Adjust for more creative/diverse responses
        topP: 0.95,
        topK: 64,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API.");
    }
    return parseGeminiResponse(text);

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        if (error.message.includes("Requested entity was not found.")) {
            // Handle specific error for API key issue if Veo-like key selection is ever added
            // For now, just re-throw or provide a generic error message
        }
    }
    throw new Error(`Failed to fetch forensic steps: ${error instanceof Error ? error.message : String(error)}`);
  }
};
