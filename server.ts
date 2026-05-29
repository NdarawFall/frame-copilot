import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize GoogleGenAI SDK safely
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("WARNING: GEMINI_API_KEY is not defined. AI features will require custom prompts.");
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI:", error);
}

// Helper to get Gemini client or throw
function getAIClient(): GoogleGenAI {
  if (!ai) {
    if (process.env.GEMINI_API_KEY) {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      return ai;
    }
    throw new Error("Le client d'intelligence artificielle n'est pas configuré. Veuillez définir GEMINI_API_KEY dans vos secrets.");
  }
  return ai;
}

// 1. Brainstorm Video Ideas Endpoint
app.post("/api/brainstorm", async (req, res) => {
  try {
    const { name, niche, contentType, platform } = req.body;
    const client = getAIClient();

    const prompt = `Génère 5 idées originales de vidéos YouTube ou Shorts captivantes pour une chaîne "faceless" nommée "${name || ''}".
    La thématique de la chaîne est la niche "${niche || 'Générale'}". 
    Le type de contenu est "${contentType || 'Éducatif/Divertissant'}" et la plateforme cible est "${platform || 'YouTube Shorts'}".
    
    Pour chaque idée, fournis :
    1. Un titre accrocheur temporaire
    2. Un concept ou pitch de 2 phrases expliquant l'angle original
    3. Une suggestion de style d'accroche (le "Hook") pour les 3 premières secondes
    4. La tension narrative ou émotion clé visée.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Tu es un expert stratégique en marketing YouTube et spécialiste de la création faceless (sans visage). Tu as aidé des millions de créateurs à percer grâce à des concepts hautement rétentifs.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  pitch: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  emotion: { type: Type.STRING }
                },
                required: ["title", "pitch", "hook", "emotion"]
              }
            }
          },
          required: ["ideas"]
        }
      }
    });

    const output = response.text ? JSON.parse(response.text.trim()) : { ideas: [] };
    res.json(output);
  } catch (error: any) {
    console.error("Error in /api/brainstorm:", error);
    res.status(500).json({ error: error.message || "Erreur interne de brainstorm" });
  }
});

// 2. Analyze & Improve Script Endpoint
app.post("/api/analyze-script", async (req, res) => {
  try {
    const { script, niche, mode } = req.body;
    if (!script) {
      return res.status(400).json({ error: "Le script est vide." });
    }

    const client = getAIClient();
    const prompt = `Analyse ce script de vidéo faceless pour la thématique "${niche || 'Générale'}" (workflow mode: "${mode || 'IA Faceless'}").
    
    Script à analyser:
    """
    ${script}
    """
    
    Donne-moi :
    1. Une évaluation du Hook (l'accroche des 5 premières secondes) avec une proposition de Hook alternatif beaucoup plus percutant.
    2. Une analyse du rythme, rétention et fluidité des blocs narratifs.
    3. Une version améliorée, réécrite et optimisée pour maximiser le temps de visionnage moyen (Average View Duration), en insérant des pauses dramatiques ou des transitions suggérées entre crochets [comme ceci].
    4. 3 conseils concrets de narration pour la voix-off.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Tu es un rewriter professionnel de scripts pour vidéos courtes (TikTok/Shorts) et vidéos documentaires YouTube faceless. Ton but est de rendre chaque mot indispensable et de clouer le spectateur à l'écran.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hookEvaluation: { type: Type.STRING, description: "Évaluation du hook actuel" },
            alternativeHook: { type: Type.STRING, description: "Proposition alternative de hook ultra-captivant" },
            pacingAnalysis: { type: Type.STRING, description: "Analyse détaillée du rythme et de la rétention" },
            optimizedScript: { type: Type.STRING, description: "Le script réécrit et entièrement optimisé avec des suggestions de transition/suspense" },
            voiceoverTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Conseils pratiques pour la voix-off"
            }
          },
          required: ["hookEvaluation", "alternativeHook", "pacingAnalysis", "optimizedScript", "voiceoverTips"]
        }
      }
    });

    const output = response.text ? JSON.parse(response.text.trim()) : {};
    res.json(output);
  } catch (error: any) {
    console.error("Error in /api/analyze-script:", error);
    res.status(500).json({ error: error.message || "Erreur d'analyse du script" });
  }
});

// 3. Generate Scene Storyboard from Script Endpoint
app.post("/api/generate-storyboard", async (req, res) => {
  try {
    const { script, durationSeconds = 60, mode } = req.body;
    if (!script) {
      return res.status(400).json({ error: "Le script est requis pour générer un storyboard." });
    }

    const client = getAIClient();
    const prompt = `À partir de ce script de vidéo faceless :
    """
    ${script}
    """
    Génère un storyboard complet découpé en scènes logiques d'une durée estimée totale d'environ ${durationSeconds} secondes.
    Chaque scène doit durer entre 3 et 12 secondes pour garder un rythme dynamique de montage. 
    Assure-toi de couvrir l'intégralité du script de manière séquentielle.
    
    Pour chaque scène, fournis rigoureusement :
    - Un numéro de scène incrémentiel
    - Les plages temporelles de début et fin de scène (ex: "0:00" à "0:05")
    - Un titre court de scène
    - Une description visuelle détaillée de ce qu'on voit à l'écran
    - Le cadrage conseillé (Plan serré, Plan large, Zoom progressif, Macro, etc.)
    - L'angle de caméra (Plongée, Contre-plongée, Niveau des yeux, Caméra subjective, etc.)
    - L'émotion visuelle cible (Tension, Curiosité, Choc, Révélation, Calme, Mystère)
    - Un prompt IA détaillé et optimisé pour générateurs d'images (comme Midjourney ou Leonardo) afin de générer le visuel idéal de cette scène (en anglais ou français selon la pertinence, de préférence anglais pour une meilleure compatibilité IA)
    - Une indication sonore ou ambiance associée (musique, bruitage spécifique ou silence dramatique)`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Tu es un réalisateur de cinéma et un spécialiste du storyboard faceless. Tu transformes un texte descriptif en une suite fluide de tableaux cinématographiques captivants.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  timeStart: { type: Type.STRING },
                  timeEnd: { type: Type.STRING },
                  title: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  framing: { type: Type.STRING },
                  angle: { type: Type.STRING },
                  emotion: { type: Type.STRING },
                  promptIA: { type: Type.STRING },
                  soundCue: { type: Type.STRING }
                },
                required: [
                  "sceneNumber", "timeStart", "timeEnd", "title", "visualDescription",
                  "framing", "angle", "emotion", "promptIA", "soundCue"
                ]
              }
            }
          },
          required: ["scenes"]
        }
      }
    });

    const output = response.text ? JSON.parse(response.text.trim()) : { scenes: [] };
    res.json(output);
  } catch (error: any) {
    console.error("Error in /api/generate-storyboard:", error);
    res.status(500).json({ error: error.message || "Erreur de génération du storyboard" });
  }
});

// 4. Generate SEO & Check Algorithm Conformity Endpoint
app.post("/api/generate-seo", async (req, res) => {
  try {
    const { title, script, niche, platform } = req.body;
    const client = getAIClient();

    const prompt = `Génère le pack SEO optimisé de publication YouTube / Shorts pour ce projet :
    Titre de travail de l'auteur : "${title || ''}"
    Niche d'exploitation : "${niche || 'Générale'}"
    Platforme cible : "${platform || 'YouTube Shorts'}"
    
    Contenu du Script de référence :
    """
    ${script || ''}
    """
    
    Fournis :
    1. 3 variantes de titres ultra-optimisées pour le CTR (taux de clic), exploitant la curiosité, les biais cognitifs ou les questions intrigantes.
    2. Une description optimisée pour le SEO (contenant naturellement les mots-clés sans faire de bourrage, avec chapitrage ou structure professionnelle de liens).
    3. Une sélection de 15 tags et hashtags pertinents mélangés.
    4. Une suggestion conceptuelle détaillée pour la miniature (Miniature / Thumbnail Concept) qui captera le regard.
    5. Des alertes algorithmiques de conformité pour repérer des mots ou de la structure qui pourraient être démétallisés, shadowbannés ou restreints (mots sensibles, expressions risquées pour l'annonceur, etc.) et proposer des solutions de rechange sécurisées.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Tu es un consultant SEO YouTube de premier rang et un auditeur d'algorithme. Tu optimises les métadonnées et certifies la conformité réglementaire et publicitaire (Ad-Friendly) pour de la diffusion virale maximale.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optimizedTitles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Les 3 meilleures options de titres à fort taux de clic"
            },
            descriptionSeo: { type: Type.STRING, description: "Description complète fluide et optimisée" },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Tags et hashtags conseillés"
            },
            thumbnailConcept: { type: Type.STRING, description: "Concept visuel détaillé de miniature ultra-cliquable" },
            conformityAlerts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  riskyTerm: { type: Type.STRING },
                  severity: { type: Type.STRING, description: "Low, Medium, High" },
                  reason: { type: Type.STRING },
                  alternative: { type: Type.STRING }
                },
                required: ["riskyTerm", "severity", "reason", "alternative"]
              },
              description: "Alertes sur les termes risqués pour l'algorithme ou l'ad-suitability"
            }
          },
          required: ["optimizedTitles", "descriptionSeo", "tags", "thumbnailConcept", "conformityAlerts"]
        }
      }
    });

    const output = response.text ? JSON.parse(response.text.trim()) : {};
    res.json(output);
  } catch (error: any) {
    console.error("Error in /api/generate-seo:", error);
    res.status(500).json({ error: error.message || "Erreur de génération SEO" });
  }
});

// 5. Generate Styled Image Prompt Endpoint
app.post("/api/generate-aesthetic-prompt", async (req, res) => {
  try {
    const { subject, style, framing, color, lighting, channelVisualGuide } = req.body;
    const client = getAIClient();

    const prompt = `Génère un prompt artistique d'image en ANGLAIS extrêmement détaillé et évocateur pour Midjourney ou Leonardo AI.
    
    Paramètres utilisateur :
    - Sujet de l'image : "${subject || 'A mysterious scene'}"
    - Style artistique souhaité : "${style || 'Cinematic'}"
    - Cadrage et Angle caméra : "${framing || 'Medium shot, eye-level'}"
    - Palette de couleurs : "${color || 'Moody selective colors'}"
    - Atmosphère et Éclairage : "${lighting || 'Volumetric moody lighting'}"
    
    Charte visuelle de la chaîne de référence :
    - "${channelVisualGuide || 'Realistic cinematic textures'}"
    
    Consignes strictes :
    1. Le prompt final de sortie doit être écrit en ANGLAIS.
    2. Il doit être structuré de façon professionnelle pour Midjourney V6 ou Leonardo.
    3. Fusionne harmonieusement les paramètres utilisateur et le style visuel de la chaîne de manière organique et esthétique.
    4. Ajoute des termes artistiques spécialisés en anglais de direction photo (texture de grain de film, objectifs, rendu de l'éclairage, contrastes, détails volumétriques, etc.).
    5. Ne mets AUCUNE introduction ou formule de politesse. Renvoie uniquement le prompt brut prêt à être copié.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Tu es un Prompt Engineer et un directeur artistique de haut vol spécialisé dans les intelligences artificielles génératives d'images (Midjourney, Leonardo.ai). Tu crées des instructions de rendu photo réalistes d'une beauté dramatique époustouflante.",
      }
    });

    const optimizedPrompt = response.text ? response.text.trim() : "";
    res.json({ optimizedPrompt });
  } catch (error: any) {
    console.error("Error in /api/generate-aesthetic-prompt:", error);
    res.status(500).json({ error: error.message || "Erreur de génération du prompt artistique" });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Frame Copilot Server] Listening on http://localhost:${PORT}`);
  });
}

startServer();
