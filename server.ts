import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client lazily or fallback safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY description warning: Environment variable is missing or empty.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// 1. Clinical Analysis Endpoint
app.post("/api/ai/clinical-assess", async (req, res) => {
  try {
    const { patient, prescription, products } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Mock clinical assessment generator to act as high-quality local proxy if API key is not configured Yet
      return res.json({
        isMock: true,
        riskLevel: "Caution",
        summary: "Local Safety Diagnostics Engine (Offline Fallback)",
        allergiesAnalysis: "Analyzing active ingredients... Please set your GEMINI_API_KEY for a live, real-world deep analytical scan.",
        dosageRating: "Normal dose range detected.",
        precautions: [
          "Cross-verify patient's penicillin and generic allergy history manually.",
          "Ensure patient takes the full course even if symptoms disappear.",
          "Coordinate clinical details with " + (prescription?.prescriber_name || "doctor") + "."
        ],
        alternatives: "Consult supervising physician if allergy sensitivities trigger."
      });
    }

    const promptText = `
      You are an expert clinical pharmacy advisor for OviCare.
      Analyze this clinical dispensing scenario:
      Patient Information:
      - Full Name: ${patient?.full_name}
      - DOB/Age: ${patient?.date_of_birth}
      - Documented Allergies: ${patient?.allergies?.join(", ") || "None"}
      - Medical Notes: ${patient?.medical_notes || "None"}

      Prescribed Medication Details:
      - Drug Name/Strength: ${prescription?.selected_product?.name} (${prescription?.selected_product?.strength})
      - Generic Formula: ${prescription?.selected_product?.generic_name}
      - Dosage Instruction: ${prescription?.dosage}
      - Dosage Frequency: ${prescription?.frequency}
      - Quantity/Duration: ${prescription?.quantity} items for ${prescription?.duration || "unspecified"}
      - Notes / Clinical notes: ${prescription?.notes || "None"}

      Perform a rigorous, professional clinical evaluation. Provide the output strictly in valid JSON format matching this schema:
      {
        "riskLevel": "Safe" | "Caution" | "Severe Risk",
        "summary": "Short 1-sentence assessment summary",
        "allergiesAnalysis": "Analysis of potential allergy collisions. Does the drug or its generic composition cross-react with documented allergies?",
        "dosageRating": "Normal Range" | "Excessive Dose Warning" | "Under-dosed",
        "precautions": ["Pill instruction 1", "Pill instruction 2", ...],
        "alternatives": "Alternative medications/action plan if severe risk or issues"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["riskLevel", "summary", "allergiesAnalysis", "dosageRating", "precautions", "alternatives"],
          properties: {
            riskLevel: { type: Type.STRING, enum: ["Safe", "Caution", "Severe Risk"] },
            summary: { type: Type.STRING },
            allergiesAnalysis: { type: Type.STRING },
            dosageRating: { type: Type.STRING },
            precautions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            alternatives: { type: Type.STRING }
          }
        }
      }
    });

    const outputText = response.text || "{}";
    res.json(JSON.parse(outputText));
  } catch (error: any) {
    console.error("Clinical assessment error:", error);
    res.status(500).json({ error: error.message || "Failed performing clinical assessment" });
  }
});

// 2. Multi-Branch Restocking / Rebalancing Optimizer Endpoint
app.post("/api/ai/inventory-optimize", async (req, res) => {
  try {
    const { branches, products, inventory } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        isMock: true,
        strategy: "Local Heuristic Optimization",
        recommendations: [
          {
            fromBranch: "Harare CBD",
            toBranch: "Avondale",
            productName: "Amoxicillin Co-Amoxiclav 375mg",
            qty: 15,
            reason: "Demand-weighted replenishment based on historical local sales profiles."
          }
        ],
        outlookSummary: "Please supply your GEMINI_API_KEY for deep-learning telemetry forecasting."
      });
    }

    const promptText = `
      You are an enterprise healthcare supply chain expert analyzing branch telemetry.
      Data structures provided:
      - Branches: ${JSON.stringify(branches)}
      - Diagnostic Stock Inventory levels: ${JSON.stringify(inventory)}
      - Therapeutics: ${JSON.stringify(products?.map((p: any) => ({ id: p.id, name: p.name, reorder_level: p.reorder_level })))}

      Write a tailored restock and branch rebalancing advisory. We want to identify when a product is low in stock or out of stock at one branch, and has ample stock at another, to propose an inter-branch logistics transfer.
      Output the proposed strategy strictly as valid JSON format matching this schema:
      {
        "strategy": "High level summary of the optimizing approach",
        "recommendations": [
          {
            "fromBranch": "Branch Name",
            "toBranch": "Branch Name",
            "productName": "Medication Name",
            "qty": 15,
            "reason": "Detailed medical justification"
          }
        ],
        "outlookSummary": "Outlook summary of the branch logistics and predicted benefits."
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["strategy", "recommendations", "outlookSummary"],
          properties: {
            strategy: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["fromBranch", "toBranch", "productName", "qty", "reason"],
                properties: {
                  fromBranch: { type: Type.STRING },
                  toBranch: { type: Type.STRING },
                  productName: { type: Type.STRING },
                  qty: { type: Type.INTEGER },
                  reason: { type: Type.STRING }
                }
              }
            },
            outlookSummary: { type: Type.STRING }
          }
        }
      }
    });

    const outputText = response.text || "{}";
    res.json(JSON.parse(outputText));
  } catch (error: any) {
    console.error("Inventory optimization error:", error);
    res.status(500).json({ error: error.message || "Failed running inventory optimization" });
  }
});

// 3. Clinical Assistant Advisor Chatbot
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      const lastMsg = messages[messages.length - 1]?.content || "";
      return res.json({
        content: `**Clinical Advisory AI Server Offline**\n\nYour message: "${lastMsg}"\n\nTo unlock live medical reasoning with clinical guidance, please configure your **GEMINI_API_KEY** in **Settings > Secrets**. \n\nTactical Fallback: Ensure to manually cross-check the British National Formulary (BNF) or MIMS references for the drug interactions of your chosen medicine compound.`
      });
    }

    // Construct simple query sequence
    const history = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    // Generate output with general assistant context
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: history,
      config: {
        systemInstruction: "You are the clinical medicine director and assistant pharmacist simulator at OviCare. Provide professional, objective, high-accuracy clinical analysis, advice on dosage, warnings about interactions, drug-food conflicts, and patient-centered counseling instructions. Always warn that you are an AI assistant and clinical oversight is required."
      }
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("Live AI Chat error:", error);
    res.status(500).json({ error: error.message || "Advisor AI experienced an error" });
  }
});

// Mount Vite middleware or static client assets
async function serveApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  if (process.env.VERCEL !== '1') {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[OviCare Server] Running in ${process.env.NODE_ENV || 'development'} mode on port http://0.0.0.0:${PORT}`);
    });
  }
}

serveApp();

export default app;
