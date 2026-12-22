import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const VALID_SCENE_IDS = new Set([
  "pendant-evening",
  "sunlit-window",
  "coffee-snacks",
  "rainy-amber",
]);
const VALID_LENS_IDS = new Set(["85mm", "50mm", "35mm", "medium-format"]);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

interface AnalyzeRequestBody {
  imageBase64?: unknown;
  mimeType?: unknown;
  wardrobe?: unknown;
  tablePairing?: unknown;
  lighting?: unknown;
  lens?: unknown;
  framing?: unknown;
  aspectRatio?: unknown;
  extraDetails?: unknown;
  engine?: unknown;
  currentPrompt?: unknown;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "12mb" }));

app.post("/api/analyze-reference", async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "Gemini API key is not configured. Open Settings > Secrets to verify your GEMINI_API_KEY.",
      });
      return;
    }

    const body = (req.body ?? {}) as AnalyzeRequestBody;
    const rawBase64 = sanitizeText(body.imageBase64, 12_000_000);
    const mimeType = sanitizeText(body.mimeType, 40).toLowerCase();

    if (!rawBase64 || !ALLOWED_MIME_TYPES.has(mimeType)) {
      res.status(400).json({
        error: "Please upload a valid JPG, PNG, or WebP reference image.",
      });
      return;
    }

    const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, "");
    const decodedBytes = Buffer.byteLength(cleanBase64, "base64");
    if (decodedBytes <= 0 || decodedBytes > MAX_IMAGE_BYTES) {
      res.status(400).json({
        error: "Reference image must be smaller than 8 MB.",
      });
      return;
    }

    const wardrobe = sanitizeText(body.wardrobe, 120) || "stylish black shirt";
    const tablePairing =
      sanitizeText(body.tablePairing, 160) || "coffee cup and delicious snacks";
    const lighting =
      sanitizeText(body.lighting, 160) || "warm hanging pendant lights";
    const lens = sanitizeText(body.lens, 120) || "85mm f/1.4 portrait lens";
    const framing = sanitizeText(body.framing, 100) || "seated half-body";
    const aspectRatio = sanitizeText(body.aspectRatio, 20) || "3:4";
    const extraDetails = sanitizeText(body.extraDetails, 240);
    const engine = sanitizeText(body.engine, 40) || "universal";
    const currentPrompt = sanitizeText(body.currentPrompt, 1600);

    const systemInstruction =
      "You are a senior portrait cinematographer and photographic lighting director. " +
      "Analyze the user's uploaded face reference photo solely to help craft an ultra-realistic, " +
      "identity-preserving AI image-generation prompt placing the exact same person inside a modern café. " +
      "Never speculate about sensitive attributes (age numbers, ethnicity, health, or identity). " +
      "Focus strictly on photographic traits: head angle, gaze direction, expression, visible hairstyle texture/shape, " +
      "glasses/facial hair if visibly worn, skin-tone lighting warmth, shadow direction, and lens sharpness. " +
      "Be concise, concrete, and practical.";

    const userPrompt = [
      "Inspect this reference portrait and return structured guidance plus a refined prompt.",
      `Target generator format: ${engine}`,
      `Selected wardrobe: ${wardrobe}`,
      `Selected table pairing: ${tablePairing}`,
      `Selected lighting mood: ${lighting}`,
      `Selected lens: ${lens}`,
      `Selected framing: ${framing} (aspect ratio ${aspectRatio})`,
      extraDetails ? `Extra user details: ${extraDetails}` : "",
      currentPrompt ? `Draft prompt to improve:\n${currentPrompt}` : "",
      "Choose recommendedLightingId from: pendant-evening, sunlit-window, coffee-snacks, rainy-amber.",
      "Choose recommendedLensId from: 85mm, 50mm, 35mm, medium-format.",
      "Write tailoredPrompt so it explicitly preserves the person's exact face, facial features, hairstyle, and natural skin texture from the reference image without altering identity.",
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: systemInstruction,
      input: [
        {
          type: "image",
          mime_type: mimeType as "image/jpeg" | "image/png" | "image/webp",
          data: cleanBase64,
        },
        {
          type: "text",
          text: userPrompt,
        },
      ],
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            subjectNotes: {
              type: "string",
              description:
                "Concise observation of pose, head angle, expression, hairstyle, and key details to preserve from the photo (1-2 sentences).",
            },
            lightingRead: {
              type: "string",
              description:
                "Observed lighting direction, color temperature, and shadow quality in the reference photo (1-2 sentences).",
            },
            compatibilityNote: {
              type: "string",
              description:
                "One practical tip explaining how best to blend this reference photo into the chosen modern café scene.",
            },
            recommendedLightingId: {
              type: "string",
              enum: [
                "pendant-evening",
                "sunlit-window",
                "coffee-snacks",
                "rainy-amber",
              ],
            },
            recommendedLensId: {
              type: "string",
              enum: ["85mm", "50mm", "35mm", "medium-format"],
            },
            tailoredPrompt: {
              type: "string",
              description:
                "Complete, ready-to-paste cinematic ultra-realistic café portrait prompt preserving the uploaded person's face and identity verbatim.",
            },
          },
          required: [
            "subjectNotes",
            "lightingRead",
            "compatibilityNote",
            "recommendedLightingId",
            "recommendedLensId",
            "tailoredPrompt",
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: "No analysis was returned for this photo. Please try again.",
      });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const recLight = sanitizeText(parsed.recommendedLightingId, 40);
    const recLens = sanitizeText(parsed.recommendedLensId, 40);

    res.json({
      subjectNotes: sanitizeText(parsed.subjectNotes, 600),
      lightingRead: sanitizeText(parsed.lightingRead, 600),
      compatibilityNote: sanitizeText(parsed.compatibilityNote, 600),
      recommendedLightingId: VALID_SCENE_IDS.has(recLight)
        ? recLight
        : "pendant-evening",
      recommendedLensId: VALID_LENS_IDS.has(recLens) ? recLens : "85mm",
      tailoredPrompt: sanitizeText(parsed.tailoredPrompt, 2400),
    });
  } catch (err: unknown) {
    const status =
      typeof err === "object" &&
      err !== null &&
      "status" in err &&
      typeof (err as { status?: unknown }).status === "number"
        ? (err as { status: number }).status
        : 500;
    const message =
      err instanceof Error ? err.message : "Unexpected server error.";

    console.error("[analyze-reference]", status, message);

    if (status === 403 || message.includes("API_KEY_INVALID")) {
      res.status(403).json({
        error:
          "The API key appears invalid or lacks permission. Please check it in Settings > Secrets.",
      });
      return;
    }
    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      res.status(429).json({
        error:
          "Rate limit reached right now. Please wait a moment and try analyzing again.",
      });
      return;
    }
    res.status(500).json({
      error: "Could not analyze the reference photo right now. Please try again.",
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (req: Request, res: Response) => {
        if (req.path.startsWith("/api/")) {
          res.status(404).json({ error: "Not found" });
          return;
        }
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Frame & Roast server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
