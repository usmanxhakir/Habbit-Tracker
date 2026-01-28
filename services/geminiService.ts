import { GoogleGenAI, Type } from "@google/genai";
import { Habit } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const generateHabitInsights = async (habits: Habit[], userLocation: string): Promise<{ tips: string[], correlation: string }> => {
  const ai = getAIClient();
  if (!ai) {
    return {
      tips: ["Add your API Key to unlock personalized AI coaching!"],
      correlation: "AI Correlation unavailable without API Key."
    };
  }

  // Calculate some basic stats to feed the AI
  const habitSummary = habits.map(h => ({
    name: h.name,
    category: h.category,
    totalCompletions: h.completed_dates.length,
    streak: calculateStreak(h.completed_dates),
    lastCompleted: h.completed_dates[h.completed_dates.length - 1] || 'never'
  }));

  const prompt = `
    Analyze the following habit data for a user in ${userLocation}. 
    Data: ${JSON.stringify(habitSummary)}
    
    Provide:
    1. Three specific, short, motivational tips (max 15 words each).
    2. One interesting correlation or pattern observation based on the categories or frequency (e.g., "You tend to exercise more when you read").
    
    Output JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            correlation: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);

  } catch (error) {
    console.error("AI Generation Error", error);
    return {
      tips: ["Consistency is key! Keep going.", "Try stacking habits for better adherence.", "Review your goals weekly."],
      correlation: "Keep tracking to see more patterns."
    };
  }
};

// Helper to calculate current streak (simplified)
function calculateStreak(dates: string[]): number {
  if (!dates.length) return 0;
  
  const sorted = [...dates].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  let streak = 0;
  let current = new Date();
  
  // If completed today, start counting. If not today but yesterday, start counting.
  // Else streak is broken (0), unless we just want to count the continuous block ending recently.
  
  // Logic: Check if today or yesterday is present.
  const hasToday = sorted.includes(today);
  const hasYesterday = sorted.includes(yesterday);
  
  if (!hasToday && !hasYesterday) return 0;
  
  let checkDate = hasToday ? new Date() : new Date(Date.now() - 86400000);
  
  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (sorted.includes(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
