import { GoogleGenAI, Type } from "@google/genai";
import type { Port, FullRedirectionPlan } from '../types';

const API_KEY = process.env.API_KEY;

// The API key check is now handled in App.tsx to provide better user feedback.
const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateRedirectionPlan = async (
  shutdownPorts: Port[],
  activePorts: Port[]
): Promise<FullRedirectionPlan> => {
  const totalShutdownCapacity = shutdownPorts.reduce((sum, p) => sum + p.capacityTEU, 0);
  const shutdownPortsString = shutdownPorts
    .map(p => `- ${p.name}, ${p.state} (Capacity: ${p.capacityTEU.toLocaleString()} TEUs)`)
    .join('\n');

  const activePortsString = activePorts
    .map(p => `- ${p.name}, ${p.state} (Available Capacity: ${p.availableCapacityTEU.toLocaleString()} TEUs)`)
    .join('\n');

  const prompt = `
    The following US ports have been shut down:
    ${shutdownPortsString}

    The total annual capacity to be redirected is ${totalShutdownCapacity.toLocaleString()} TEUs. 
    
    Here is a list of available alternative ports and their current *available annual capacities*:
    ${activePortsString}

    You are a senior supply-chain resilience analyst. Your task is to create a contingency rerouting plan.

    Analyze the available ports and create a redirection plan. The total redirected capacity in your plan should sum up to approximately ${totalShutdownCapacity.toLocaleString()} TEUs.

    Provide the response as a single JSON object with two keys:
    1. "summary": A 1-2 sentence high-level summary of the redirection strategy. Explain the logic behind the chosen ports (e.g., proximity, capacity, transport links).
    2. "plan": An array of objects, where each object contains 'portName', 'redirectedCapacity', and a brief 'reasoning' for the choice.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A high-level summary of the redirection strategy.",
            },
            plan: {
              type: Type.ARRAY,
              description: "The detailed redirection plan for each port.",
              items: {
                type: Type.OBJECT,
                properties: {
                  portName: {
                    type: Type.STRING,
                    description: "The name of the port receiving redirected capacity.",
                  },
                  redirectedCapacity: {
                    type: Type.NUMBER,
                    description: "The amount of TEU capacity redirected to this port.",
                  },
                  reasoning: {
                    type: Type.STRING,
                    description: "A brief explanation for why this port was chosen and the capacity assigned.",
                  },
                },
                required: ["portName", "redirectedCapacity", "reasoning"],
              },
            },
          },
          required: ["summary", "plan"],
        },
      },
    });

    const responseText = response.text.trim();
    const result = JSON.parse(responseText);
    
    return result as FullRedirectionPlan;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate a redirection plan from the AI. Please check your API key and try again.");
  }
};