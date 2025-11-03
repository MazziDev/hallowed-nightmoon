import type { NextApiRequest, NextApiResponse } from "next";
import { v2 as cloudinary } from "cloudinary";
import { getPlaqueTemplatePublicId } from "@/lib/cloudinary";

interface PlaqueRequestBody {
  displayName?: string;
  blessing?: string;
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function ensureConfigured() {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new Error("CLOUDINARY_CLOUD_NAME não configurado.");
  }
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Método não permitido" });
    return;
  }

  try {
    ensureConfigured();
  } catch (error) {
    res.status(500).json({ error: String(error instanceof Error ? error.message : error) });
    return;
  }

  const { displayName, blessing } = req.body as PlaqueRequestBody;
  if (!displayName) {
    res.status(400).json({ error: "Informe o nome para a placa." });
    return;
  }

  const safeBlessing = blessing && blessing.trim() ? blessing.trim() : "Que a luz da tua memória caminhe comigo.";
  const today = new Date().toISOString().slice(0, 10);
  const template = getPlaqueTemplatePublicId();

  const transformation = [
    { width: 1200, height: 1200, crop: "fill", gravity: "center", effect: "vignette:60" },
    {
      overlay: {
        font_family: "Playfair Display",
        font_size: 60,
        font_weight: "bold",
        text: `Exalted by ${displayName}`,
      },
      color: "#f6f1ff",
      gravity: "north",
      y: 200,
    },
    {
      overlay: {
        font_family: "Montserrat",
        font_size: 32,
        text: safeBlessing,
      },
      color: "#d7d6ff",
      gravity: "center",
      y: 120,
      width: 900,
      crop: "fit",
    },
    {
      overlay: {
        font_family: "Montserrat",
        font_size: 26,
        text: `— ${today}`,
      },
      color: "#9aa6ff",
      gravity: "south",
      y: 160,
    },
    { effect: "sharpen:80" },
  ];

  const plaqueUrl = cloudinary.url(template, {
    transformation,
    format: "png",
    quality: "auto",
    fetch_format: "auto",
    secure: true,
  });

  res.status(200).json({ url: plaqueUrl });
}
