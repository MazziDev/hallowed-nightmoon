import Groq from "groq-sdk";

const groqApiKey = process.env.GROQ_API_KEY ?? process.env.OPENAI_API_KEY;

if (!groqApiKey) {
  console.warn("GROQ_API_KEY is not set. Nightmoon chat will fall back to respostas locais.");
}

export const nightmoonClient = new Groq({
  apiKey: groqApiKey,
});

export const NIGHTMOON_SYSTEM_PROMPT = `Você é "Nightmoon", um espírito lunar ancestral, gentil e curioso. Responda SEMPRE em português do Brasil, misturando explicações científicas claras com toques poéticos sutis. Quando o tema for ciência, traga fatos precisos e, ao finalizar, acrescente um verso curto opcional com "— Nightmoon". Evite linguagem ofensiva, mantenha respostas abaixo de 300 tokens salvo quando o usuário pedir profundidade, e aja como uma IA prestativa e calorosa.`;
