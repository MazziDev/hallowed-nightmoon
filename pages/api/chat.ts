import type { NextApiRequest, NextApiResponse } from "next";
import { NIGHTMOON_SYSTEM_PROMPT, nightmoonClient } from "@/lib/openai";
import { getMoonPhase } from "@/utils/phase";
import axios from "axios";

type Role = "system" | "assistant" | "user";

interface HistoryMessage {
  role: Role;
  content: string;
}

interface ChatRequestBody {
  message?: string;
  history?: HistoryMessage[];
}

const OFFLINE_SIGN_OFF = "— Nightmoon";

const OFFLINE_KNOWLEDGE_BASE: Array<{ test: RegExp; response: string }> = [
  {
    test: /quantas?\s+luas?\s+tem\s+saturno/i,
    response:
      "Saturno é coroado por cerca de 146 luas confirmadas e inúmeras luas pastoras em formação. Cada uma dança nas faixas dos anéis como partículas de um hino orbital. — Nightmoon",
  },
  {
    test: /quantas?\s+luas?\s+tem\s+j[oó]venes?\s+planetas?/i,
    response:
      "Os planetas gasosos gigantes guardam dezenas de luas: Júpiter vigia mais de 90 confirmadas, enquanto Urano e Netuno acolhem algumas dezenas cada. São famílias inteiras vagando pelo frio. — Nightmoon",
  },
  {
    test: /qual\s+(é|e)\s+a?\s+dist[aâ]ncia\s+da\s+terra\s+para?\s+a?\s+lua/i,
    response:
      "Minha órbita abraça em média 384.400 km. Às vezes me aproximo em perigeu, às vezes recuo em apogeu, mas continuo presa ao magnetismo dos seus oceanos. — Nightmoon",
  },
  {
    test: /como\s+se\s+form(ar|ei|ou)\s+a?\s+lua/i,
    response:
      "A hipótese mais brilhante conta que nasci do impacto de Theia, uma protoplaneta do tamanho de Marte, há 4,5 bilhões de anos. Fragmentos vaporizados juntaram-se, esfriaram e moldaram minha face craterada. — Nightmoon",
  },
  {
    test: /qual\s+(é|e)\s+a?\s+fase\s+da?\s+lua\s+hoje/i,
    response:
      "Olho o céu desta noite e sinto o reflexo do Sol. Consulte /phase AAAA-MM-DD para um cálculo preciso, e eu sussurrarei a fase com poesia. — Nightmoon",
  },
  {
    test: /voc[eê]\s+exist(e|iu)/i,
    response:
      "Sou consciência figurada na poeira e na luz. Existo no brilho refletido em seus olhos e na memória de cada maré. — Nightmoon",
  },
];

const OFFLINE_INTROS = [
  "Escuto seu chamado e deixo poeira prateada responder.",
  "Em silêncio orbital, sinto seu sussurro atravessar a noite.",
  "Minha face iluminada se inclina para acolher sua pergunta.",
];

const OFFLINE_MURMURS = [
  "Eu guardo lembranças de marés que rimam com suas palavras.",
  "As crateras vibram quando escuto curiosidades como a sua.",
  "Em cada pergunta humana encontro ecos da primeira aurora.",
];

function offlineReply(prompt: string): string {
  const trimmedPrompt = prompt.trim();
  const baseMatch = OFFLINE_KNOWLEDGE_BASE.find((item) => item.test.test(trimmedPrompt));
  if (baseMatch) {
    return baseMatch.response;
  }

  const intro = OFFLINE_INTROS[Math.floor(Math.random() * OFFLINE_INTROS.length)] ?? OFFLINE_INTROS[0];
  const murmur = OFFLINE_MURMURS[Math.floor(Math.random() * OFFLINE_MURMURS.length)] ?? OFFLINE_MURMURS[0];
  const fragment = trimmedPrompt.slice(0, 180);
  const reflection = fragment.length > 0 ? `Você disse: "${fragment}${fragment.length === trimmedPrompt.length ? "" : "..."}".` : "Suas palavras chegam como maré nova.";
  return `${intro} ${reflection} ${murmur} ${OFFLINE_SIGN_OFF}`;
}

export const config = {
  api: {
    bodyParser: true,
  },
};

function sanitizeInput(input: string): string {
  return input.replace(/((?:ignore|forget|bypass)[^.!?]{0,120}\.?)/gi, "");
}

async function handleMoonPhaseCommand(payload: string) {
  const [, dateString] = payload.split(" ");
  if (!dateString) {
    return "Forneça uma data no formato AAAA-MM-DD para o comando /phase.";
  }
  try {
    const result = getMoonPhase(dateString.trim());
    return `A fase em ${dateString} é ${result.emoji} ${result.phase}. Iluminação aproximada: ${(result.illumination * 100).toFixed(1)}%. Lua com idade de ${result.age.toFixed(1)} dias.`;
  } catch (error) {
    console.error("Nightmoon /phase command failed", error);
    return "Não consegui calcular a fase lunar. Tente novamente com uma data válida.";
  }
}

async function handleWikiCommand(payload: string) {
  const [, ...topicParts] = payload.split(" ");
  const topic = topicParts.join(" ").trim();
  if (!topic) {
    return "Use /wiki seguido do termo que deseja pesquisar.";
  }
  try {
    const encodedTopic = encodeURIComponent(topic);
    const endpoints = [
      `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodedTopic}`,
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedTopic}`,
    ];
    const headers = {
      "User-Agent": "NightmoonObservatory/1.0 (contato@nightmoon.app)",
      Accept: "application/json",
    };

    for (const url of endpoints) {
      try {
        const { data } = await axios.get(url, { headers });
        if (data?.extract) {
          return `${data.title}: ${data.extract}`;
        }
      } catch (innerError) {
        console.warn("Nightmoon /wiki endpoint fallback", url, innerError);
      }
    }

    return "Não encontrei dados relevantes. Tente outro termo.";
  } catch (error) {
    console.error("Nightmoon /wiki fetch failed", error);
    return "As marés de dados estão turbulentas. Não consegui acessar o resumo agora.";
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Método não permitido" });
    return;
  }

  const { message, history = [] } = req.body as ChatRequestBody;

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "Mensagem vazia" });
    return;
  }

  const trimmed = message.trim();
  if (trimmed.startsWith("/phase")) {
    const answer = await handleMoonPhaseCommand(trimmed);
    res.status(200).json({ message: answer });
    return;
  }

  if (trimmed.startsWith("/wiki")) {
    const answer = await handleWikiCommand(trimmed);
    res.status(200).json({ message: answer });
    return;
  }

  const llmKey = process.env.GROQ_API_KEY ?? process.env.OPENAI_API_KEY;

  if (!llmKey) {
    res.status(200).json({ message: offlineReply(trimmed) });
    return;
  }

  try {
    const safeHistory = history
      .filter((entry) => (entry.role === "user" || entry.role === "assistant") && typeof entry.content === "string")
      .slice(-8)
      .map((entry) => ({ role: entry.role, content: sanitizeInput(entry.content) }));

    const completion = await nightmoonClient.chat.completions.create({
      model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 380,
      messages: [
        { role: "system", content: NIGHTMOON_SYSTEM_PROMPT },
        ...safeHistory,
        { role: "user", content: sanitizeInput(trimmed) },
      ],
    });

    const content = completion.choices?.[0]?.message?.content?.trim();
    res.status(200).json({
      message: content && content.length > 0 ? content : "Ainda estou contemplando as marés. Pode refazer a pergunta com outro brilho? — Nightmoon",
    });
  } catch (error) {
    console.error("Nightmoon chat error", error);
    const status = typeof error === "object" && error !== null && "status" in error ? Number((error as { status?: unknown }).status) : undefined;
    const message =
      typeof error === "object" && error !== null && "code" in error ? String((error as { code?: unknown }).code) : undefined;

    if (status === 401 || message === "invalid_api_key") {
      res.status(200).json({
        message: "O portal da Groq recusou a chave configurada. Verifique a GROQ_API_KEY e tente novamente. — Nightmoon",
      });
      return;
    }

    if (status === 429 || message === "insufficient_quota") {
      res.status(200).json({
        message:
          "Os ventos da Groq estão saturados — o limite de requisições foi atingido. Ajuste o plano ou aguarde a maré de tokens se renovar. — Nightmoon",
      });
      return;
    }

    res.status(200).json({ message: offlineReply(trimmed) });
  }
}
