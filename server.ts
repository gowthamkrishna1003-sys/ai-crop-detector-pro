import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Helper function to lazily initialize GoogleGenAI client
function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ==========================================================================
// API ROUTES
// ==========================================================================

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 1. GEMINI VISION AI CROP DISEASE DIAGNOSIS
app.post("/api/gemini/diagnose", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", cropContext = "" } = req.body;

    if (!imageBase64) {
      res.status(400).json({ error: "Missing imageBase64 parameter." });
      return;
    }

    const ai = getGenAIClient();

    // Clean base64 string if it contains data URL prefix
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: mimeType,
      },
    };

    const promptText = `Analyze this crop leaf photo carefully as an expert plant pathologist and agronomist. 
${cropContext ? `Context/Crop specified by farmer: ${cropContext}` : ""}
Diagnose whether the leaf exhibits any disease, fungal rust, blight, bacterial spot, mildew, insect damage, nutrient deficiency, or if it is healthy.
Return a precise, scientifically accurate diagnosis in JSON format matching the schema provided.
Provide actionable, realistic treatment protocols suitable for farmers (both organic and chemical solutions).`;

    // MUST use gemini-3.1-pro-preview for image understanding as required
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [imagePart, { text: promptText }],
      },
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            disease: { type: Type.STRING, description: "Common name of the crop disease or 'Healthy Leaf'" },
            scientificName: { type: Type.STRING, description: "Latin scientific name of pathogen or 'Physiologically Healthy'" },
            crop: { type: Type.STRING, description: "Crop name and plant family" },
            severity: { type: Type.STRING, description: "Severity level: High, Moderate, Low, or Healthy" },
            confidence: { type: Type.INTEGER, description: "Diagnostic confidence percentage (e.g. 92)" },
            symptoms: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of visual symptoms identified on the leaf",
            },
            recommendation: {
              type: Type.OBJECT,
              properties: {
                immediate: { type: Type.STRING, description: "Immediate physical or cultural step required" },
                organic: { type: Type.STRING, description: "Organic or biological treatment option" },
                chemical: { type: Type.STRING, description: "Chemical fungicide/bactericide or 'None required'" },
                prevention: { type: Type.STRING, description: "Long-term prevention and crop rotation guidance" },
              },
              required: ["immediate", "organic", "chemical", "prevention"],
            },
            environmentalRiskFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Weather or environmental risk factors compounding this issue",
            },
          },
          required: ["disease", "scientificName", "crop", "severity", "confidence", "symptoms", "recommendation"],
        },
      },
    });

    const responseText = response.text || "{}";
    const parsedData = JSON.parse(responseText);

    res.json({ success: true, result: parsedData });
  } catch (error: any) {
    console.error("Gemini Diagnosis Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to analyze crop leaf image with Gemini AI.",
    });
  }
});

// 2. GOOGLE SEARCH GROUNDED REGIONAL AGRICULTURAL ADVISORY & PEST ALERTS
app.post("/api/gemini/regional-advisory", async (req, res) => {
  try {
    const { location = "Fresno, California", crop = "General Crops" } = req.body;

    const ai = getGenAIClient();

    const promptText = `Find current real-time agricultural news, local pest outbreak alerts, crop weather advisories, and farming market updates for farmers in ${location} growing ${crop}. 
Synthesize an up-to-date, highly relevant 3-4 bullet point summary for farmers regarding current weather risks, active pest or disease outbreaks, and recommended field actions for this week.`;

    // MUST use gemini-3.5-flash with googleSearch tool
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "No news data returned.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const sources = chunks.map((chunk: any) => ({
      title: chunk.web?.title || "Web Source",
      uri: chunk.web?.uri || "#",
    }));

    res.json({
      success: true,
      summary: text,
      sources: sources,
      location: location,
    });
  } catch (error: any) {
    console.error("Search Grounding Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to retrieve search-grounded regional advisory.",
    });
  }
});

// 3. GOOGLE MAPS GROUNDED FARM SUPPLIER & EXTENSION SEARCH
app.post("/api/gemini/maps-search", async (req, res) => {
  try {
    const { location = "Fresno, CA", queryType = "fertilizer and seed suppliers" } = req.body;

    const ai = getGenAIClient();

    const promptText = `Find real, nearby ${queryType}, agricultural extension services, crop diagnostic laboratories, or farm equipment dealers near ${location}.
Provide a helpful summary for local farmers with specific place names, addresses, ratings, or guidance on where to go.`;

    // MUST use gemini-3.5-flash with googleMaps tool
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const text = response.text || "No location results returned.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const mapPlaces = chunks
      .filter((c: any) => c.web?.title || c.place)
      .map((c: any) => ({
        title: c.web?.title || c.place?.title || "Ag Location",
        uri: c.web?.uri || c.place?.uri || "#",
      }));

    res.json({
      success: true,
      summary: text,
      places: mapPlaces,
      location: location,
    });
  } catch (error: any) {
    console.error("Maps Grounding Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to locate agricultural services with Google Maps grounding.",
    });
  }
});

// 4. MULTI-TURN GEMINI AGRONOMIST CHATBOT
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages = [], userContext = {} } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "Messages array is required." });
      return;
    }

    const ai = getGenAIClient();

    // System instruction defining the chatbot role
    const systemInstruction = `You are Dr. Elena Vance, Senior Chief Agronomist and Crop Pathology Specialist at AI Crop Doctor. 
Your role is to assist farmers, commercial growers, and agricultural extension officers with compassionate, practical, scientifically rigorous farming advice.
Maintain a warm, clear, professional tone. Focus on integrated pest management (IPM), soil health, irrigation efficiency, and sustainable crop yields.
User context: ${JSON.stringify(userContext)}`;

    // Convert messages to Gemini format (role: 'user' or 'model', parts: [{ text }])
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" || m.role === "model" ? "model" : "user",
      parts: [{ text: m.content || m.text || "" }],
    }));

    // Choose model based on complexity preference
    const lastMsg = messages[messages.length - 1]?.content || "";
    const isComplex = lastMsg.length > 200 || /chemistry|pathology|soil profile|yield formula|biochemistry/i.test(lastMsg);
    const selectedModel = isComplex ? "gemini-3.1-pro-preview" : "gemini-3.5-flash";

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.4,
      },
    });

    res.json({
      success: true,
      reply: response.text || "I'm here to help with your crop questions.",
      modelUsed: selectedModel,
    });
  } catch (error: any) {
    console.error("Gemini Chatbot Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to process chat message with Gemini AI.",
    });
  }
});

// 5. FAST FIELD ADVISORY (GEMINI 3.1 FLASH LITE)
app.post("/api/gemini/fast-advisory", async (req, res) => {
  try {
    const { topic = "general farm tip" } = req.body;

    const ai = getGenAIClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: `Provide a quick 2-sentence actionable agronomist field tip regarding: ${topic}.`,
      config: {
        temperature: 0.3,
      },
    });

    res.json({
      success: true,
      tip: response.text,
      modelUsed: "gemini-3.1-flash-lite",
    });
  } catch (error: any) {
    console.error("Fast Advisory Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to get fast field advisory.",
    });
  }
});

// 3. DEEP THINKING MODE (HIGH REASONING AGRONOMIST CONSULTATION)
app.post("/api/gemini/deep-consult", async (req, res) => {
  try {
    const { query, crop, soilType, irrigation, weatherContext } = req.body;

    if (!query) {
      res.status(400).json({ error: "Missing query parameter." });
      return;
    }

    const ai = getGenAIClient();

    const promptText = `System: You are an elite Chief Agronomic Pathologist and Soil-Crop Systems Scientist.
Analyze the following complex farming scenario using high-level deep reasoning:

- Farmer Query: ${query}
- Crop Type: ${crop || "Unspecified"}
- Soil Profile / pH: ${soilType || "Standard Agricultural Soil"}
- Irrigation System: ${irrigation || "Standard"}
- Local Weather / Microclimate: ${weatherContext || "Variable"}

Provide a comprehensive, multi-phase expert agronomist diagnosis. Breakdown your analysis into:
1. Deep Root-Cause Analysis (Biological, Climatic & Soil Mechanics)
2. Differential Diagnosis & Risk Matrix
3. Step-by-Step Integrated Crop Management (ICM) Plan
4. Expected Yield Impact & Mitigation Strategy`;

    // Using gemini-3.1-pro-preview with ThinkingLevel.HIGH
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: promptText,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
      },
    });

    res.json({
      success: true,
      report: response.text,
      modelUsed: "gemini-3.1-pro-preview (High Thinking Level)",
    });
  } catch (error: any) {
    console.error("Deep Consult Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate deep agronomist consultation.",
    });
  }
});

// ==========================================================================
// VITE MIDDLEWARE & STATIC SERVER
// ==========================================================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Crop Doctor Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
