import { GoogleGenAI } from "@google/genai";
import { AppState, ChartDataPoint } from "../types";

// Helper to format data for Gemini without revealing user identity
const formatDataForAnalysis = (data: ChartDataPoint[]) => {
  return data.map(d => ({
    date: d.name,
    water_ml: d.water,
    bio_function_1: d.urine, // Anonymized
    bio_function_2: d.stool, // Anonymized
    sleep_hours: d.sleepHours,
    mood_wake_score: d.moodWake,
    mood_day_score: d.moodDay,
    privacy_habit_count: d.masturbation,
  }));
};

export const analyzeHealthTrends = async (data: ChartDataPoint[]): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });
  const recentData = data.slice(-7); // Analyze last 7 days
  const formattedData = JSON.stringify(formatDataForAnalysis(recentData));

  const prompt = `
    Actúa como un analista de datos de salud enfocado en la privacidad.
    Analiza los siguientes datos JSON de la última semana de un usuario.
    
    Los datos incluyen:
    - water_ml: Ingesta de agua.
    - bio_function_1: Frecuencia urinaria.
    - bio_function_2: Frecuencia de deposiciones.
    - sleep_hours: Horas de sueño.
    - mood_wake_score: Estado de ánimo al despertar (escala 1-10).
    - mood_day_score: Estado de ánimo general del día (escala 1-10).
    - privacy_habit_count: Frecuencia de un hábito privado.

    Instrucciones:
    1. Identifica correlaciones obvias (ej. sueño vs estado de ánimo, agua vs funciones biológicas).
    2. Busca patrones en los indicadores de bienestar (ánimo y sueño).
    3. Mantén un tono profesional, minimalista y directo.
    4. NO especules sobre qué es el hábito privado. Solo analiza los números.
    5. Responde en español. Máximo 3 oraciones concisas.

    Datos:
    ${formattedData}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No se pudo generar un análisis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Error al conectar con el asistente.");
  }
};