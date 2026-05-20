import { GoogleGenAI } from '@google/genai';

const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY";

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const generateQuizQuestions = async (topic, difficulty = 'medium') => {
  const difficultyMap = {
    easy: 'simple and beginner-friendly, suitable for kids or general audiences',
    medium: 'moderately challenging, suitable for general audiences with some knowledge',
    hard: 'difficult and specific, suitable for experts or enthusiasts'
  };

  const prompt = `Generate a JSON array of exactly 5 multiple choice trivia questions about the topic: "${topic}".
Difficulty level: ${difficultyMap[difficulty] || difficultyMap['medium']}.
Each object in the array must exactly match this structure:
[
  {
    "text": "The question text?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctIndex": 0,
    "timeLimit": 20,
    "explanation": "A 1-sentence fun fact explaining why the answer is correct."
  }
]
Rules:
- For easy questions, set timeLimit to 30.
- For medium questions, set timeLimit to 20.
- For hard questions, set timeLimit to 15.
- Make wrong answers plausible — not obviously incorrect.
- Return ONLY valid JSON array. No markdown, no backticks. Just raw JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let rawText = response.text.trim();
    if (rawText.startsWith('```json')) rawText = rawText.slice(7, -3).trim();
    else if (rawText.startsWith('```')) rawText = rawText.slice(3, -3).trim();

    return JSON.parse(rawText);
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Failed to generate questions. Check your API key and try again.");
  }
};
