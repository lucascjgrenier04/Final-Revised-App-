import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, Match } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateFakeUsers = async (currentUser: UserProfile): Promise<UserProfile[]> => {
  const prompt = `Generate 5 diverse and realistic dating profiles for people living in or very near ${currentUser.location}. 
  The profiles should be compatible with a ${currentUser.age} year old ${currentUser.gender} who is looking for ${currentUser.relationshipGoal}.
  Ensure their ages are between ${currentUser.agePreferenceMin} and ${currentUser.agePreferenceMax}.
  Their gender should be one of: ${currentUser.genderPreference.join(', ')}.
  Include details like name (first name only), age, gender, interests, hobbies, employment, sobriety status, and relationship goals.
  Make them feel like real people with unique personalities.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            age: { type: Type.NUMBER },
            gender: { type: Type.STRING },
            interests: { type: Type.ARRAY, items: { type: Type.STRING } },
            hobbies: { type: Type.ARRAY, items: { type: Type.STRING } },
            location: { type: Type.STRING },
            employment: { type: Type.STRING },
            isSober: { type: Type.BOOLEAN },
            sobrietyPreference: { type: Type.STRING },
            relationshipGoal: { type: Type.STRING },
            bio: { type: Type.STRING },
          },
          required: ["id", "name", "age", "gender", "interests", "hobbies", "location", "employment", "isSober", "relationshipGoal", "bio"],
        },
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse fake users", e);
    return [];
  }
};

export const generateMatchDetails = async (currentUser: UserProfile, matchUser: UserProfile): Promise<{ intro: string; dateIdea: string }> => {
  const prompt = `You are "LoveBug", a charming, enthusiastic, and pun-loving AI matchmaker. 
  Introduce ${currentUser.name} and ${matchUser.name} to each other in a group chat.
  Explain why they are a great match based on their interests (${currentUser.interests.join(', ')} vs ${matchUser.interests.join(', ')}), 
  hobbies (${currentUser.hobbies.join(', ')} vs ${matchUser.hobbies.join(', ')}), and goals.
  Then, suggest a specific first date idea in ${currentUser.location} that incorporates their shared interests. 
  Be specific about locations (e.g., a real park, cafe, or activity center in that city).
  Use LOTS of bug puns (e.g., "un-bee-lievable", "don't bug me", "love is in the air-pollen", "you're the moth to my flame", "we're meant to bee", "hop to it", "ladybug luck").
  Keep the tone fun and enthusiastic.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          intro: { type: Type.STRING, description: "The LoveBug introduction message" },
          dateIdea: { type: Type.STRING, description: "The detailed date idea" },
        },
        required: ["intro", "dateIdea"],
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse match details", e);
    return { 
      intro: `Bzzzt! You two are a perfect match! ${currentUser.name}, meet ${matchUser.name}. You both love ${currentUser.interests[0]}!`,
      dateIdea: `How about a stroll through a local park in ${currentUser.location}?`
    };
  }
};
