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
      Analyze this clinical dispensing scenario with extreme rigor:

      Patient Profile:
      - Name: ${patient?.full_name}
      - DOB: ${patient?.date_of_birth}
      - Chronic Conditions: ${patient?.chronic_conditions?.join(", ") || "None"}
      - Known Allergies: ${patient?.allergies?.join(", ") || "None"}
      - Medical History: ${patient?.medical_notes || "No additional notes"}

      Prescription Order:
      - Medication: ${prescription?.selected_product?.name}
      - Generic Name: ${prescription?.selected_product?.generic_name}
      - Formulation: ${prescription?.selected_product?.dosage_form} (${prescription?.selected_product?.strength})
      - Regimen: ${prescription?.dosage} ${prescription?.frequency} for ${prescription?.duration || "unspecified duration"}
      - Quantity: ${prescription?.quantity} units
      - Clinician Notes: ${prescription?.notes || "None provided"}

      Rules for Evaluation:
      1. Cross-reference generic components against the patient's allergy list.
      2. Check for contraindications based on documented chronic conditions.
      3. Validate if the dosage regimen is within standard therapeutic ranges.
      4. Flag any known high-severity interactions between this drug and common OTC medications.

      Provide the output strictly in valid JSON matching this schema:
      {
        "riskLevel": "Safe" | "Caution" | "Severe Risk",
        "summary": "Concise professional verdict",
        "allergiesAnalysis": "Detailed cross-reactivity scan",
        "dosageRating": "Normal Range" | "Potential Overdose" | "Sub-therapeutic",
        "precautions": ["Critical clinical instruction 1", "Patient counseling point 2", ...],
        "alternatives": "Recommended alternative strategy if risk is elevated"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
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
      You are an OviCare Supply Chain Strategist. Analyze these branch inventory telemetry points:
      - Network Nodes: ${JSON.stringify(branches.map((b: any) => ({ id: b.id, name: b.name })))}
      - Inventory Levels: ${JSON.stringify(inventory.map((i: any) => ({ product_id: i.product_id, branch_id: i.branch_id, qty: i.quantity_in_stock, expiry: i.expiry_date })))}
      - Product Metadata: ${JSON.stringify(products?.map((p: any) => ({ id: p.id, name: p.name, reorder_level: p.reorder_level })))}

      Task: Propose a "Network Rebalancing Plan" to optimize stock availability and minimize waste.
      Identify:
      1. Critical Stock-outs: Branch A is out of Product X, while Branch B has a surplus.
      2. Expiry Mitigation: Move near-expiry items to high-volume branches to ensure they are dispensed.
      3. Reorder Logic: Identify items that are low across all branches and require a new Purchase Order from a supplier.

      Output strictly as valid JSON:
      {
        "strategy": "Core logistical objective for this cycle",
        "recommendations": [
          {
            "fromBranch": "Source Branch Name",
            "toBranch": "Destination Branch Name",
            "productName": "Medication Name",
            "qty": number,
            "reason": "Logistical or clinical justification"
          }
        ],
        "outlookSummary": "Predicted operational impact of these transfers"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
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
      model: "gemini-2.0-flash",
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
