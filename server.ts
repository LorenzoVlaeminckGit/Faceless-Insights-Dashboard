import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Client } from "@notionhq/client";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.get("/api/notion/status", (req, res) => {
    const hasKey = Boolean(process.env.NOTION_API_KEY);
    const hasDb = Boolean(process.env.NOTION_DATABASE_ID);
    res.json({
      configured: hasKey && hasDb,
      hasApiKey: hasKey,
      hasDatabaseId: hasDb,
    });
  });

  app.get("/api/notion/channels", async (req, res) => {
    try {
      const apiKey = process.env.NOTION_API_KEY;
      const databaseId = process.env.NOTION_DATABASE_ID;

      if (!apiKey || !databaseId) {
        return res.status(400).json({ error: "Notion API key or Database ID is missing. Please configure them in your environment settings." });
      }

      const notion = new Client({ auth: apiKey });
      const response = await (notion as any).databases.query({
        database_id: databaseId,
      });

      // Map Notion properties to our Channel type
      const channels = response.results.map((page: any) => {
        const props = page.properties;
        
        const extractString = (prop: any) => {
          if (!prop) return "";
          if (prop.type === "title") return prop.title[0]?.plain_text || "";
          if (prop.type === "rich_text") return prop.rich_text[0]?.plain_text || "";
          if (prop.type === "select") return prop.select?.name || "";
          if (prop.type === "url") return prop.url || "";
          return "";
        };

        const extractNumber = (prop: any) => {
          if (!prop) return 0;
          if (prop.type === "number") return prop.number || 0;
          return 0;
        };
        
        const extractBoolean = (prop: any) => {
          if (!prop) return false;
          if (prop.type === "checkbox") return prop.checkbox || false;
          return false;
        };

        // Try to find the title property for the name
        const nameProp = Object.values(props).find((p: any) => p.type === "title");

        return {
          id: page.id,
          name: nameProp ? extractString(nameProp) : "Unnamed Channel",
          platform: extractString(props.Platform || props.platform) || "YouTube",
          niche: extractString(props.Niche || props.niche) || "General",
          subscriberCount: extractNumber(props.Subscribers || props.subscriberCount || props.SubscriberCount),
          monthlyViews: extractNumber(props.Views || props.monthlyViews || props.MonthlyViews),
          monthlyRevenueEst: extractNumber(props.Revenue || props.monthlyRevenueEst || props.MonthlyRevenueEst),
          isMonetized: extractBoolean(props.Monetized || props.isMonetized),
          postingFrequency: extractString(props.Frequency || props.postingFrequency || props.PostingFrequency) || "Weekly",
          referenceLink: extractString(props.Link || props.referenceLink || props.URL),
          strategyNotes: extractString(props.Notes || props.strategyNotes || props.StrategyNotes),
          lastUpdated: page.last_edited_time || new Date().toISOString()
        };
      });

      res.json({ channels, count: channels.length });

    } catch (e: any) {
      console.error("Notion Error:", e);
      res.status(500).json({ error: e.message || 'Failed to fetch from Notion database.' });
    }
  });

  app.post("/api/analyze-channel", async (req, res) => {
    try {
      const { channel } = req.body;
      if (!channel) {
        return res.status(400).json({ error: "Channel data is required" });
      }

      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY, 
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } 
      });

      const prompt = `You are a world-class growth strategist and monetization expert for faceless social media channels.
Analyze this channel and provide concise, high-impact tactical advice:
- Name: ${channel.name}
- Platform: ${channel.platform}
- Niche: ${channel.niche}
- Subscribers/Followers: ${channel.subscriberCount}
- Monthly Views: ${channel.monthlyViews}
- Estimated Monthly Revenue: $${channel.monthlyRevenueEst}
- Monetized Status: ${channel.isMonetized ? 'Yes' : 'No'}
- Posting Cadence: ${channel.postingFrequency}
- Existing Strategy Notes: ${channel.strategyNotes || 'None'}

Please provide:
1. 🎯 3 High-CTR Video Title & Hook Concepts tailored for faceless format
2. 🚀 Viral Growth Lever (algorithmic optimization for ${channel.platform})
3. 💰 Revenue Multiplier (how to scale or initiate monetization in the ${channel.niche} niche)
4. ⏱️ Optimal Posting & Workflow Tip

Keep the formatting clean, structured with bullet points and bold highlights.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const analysis = response.text;
      res.json({ analysis });
    } catch (e: any) {
      console.error("AI Analysis Error:", e);
      res.status(500).json({ error: e.message || "Failed to generate AI analysis" });
    }
  });

  app.post("/api/generate-content-ideas", async (req, res) => {
    try {
      const { channelName, platform, niche, format, topicKeywords } = req.body;

      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY, 
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } 
      });

      const prompt = `You are a viral YouTube/TikTok faceless content mastermind.
Generate a comprehensive faceless content blueprint:
- Channel: ${channelName || 'Unnamed'}
- Platform: ${platform || 'YouTube'}
- Niche: ${niche || 'General'}
- Format: ${format || 'Longform Video (8-12 mins)'}
- Focus Theme/Keywords: ${topicKeywords || 'Top trending topic in this niche'}

Provide the output in structured format with these sections:
1. 🔥 **5 High-CTR Viral Titles** (Tested psychological patterns: Curiosity gap, Counter-intuitive, Urgency, Extreme outcome)
2. 🪝 **3 High-Retention Hooks (First 5 seconds)** (Word-for-word opening scripts with exact voiceover pacing and SFX notes)
3. 🎬 **Faceless Visual & B-Roll Direction** (Exact stock video, Ken Burns motion, 2D animations, or screen captures to use)
4. 🖼️ **Thumbnail Concept** (Visual composition, contrast colors, 3-word bold overlay text)
5. 💰 **Monetization & CTA Strategy** (Affiliate integration or sponsor placement tailored to this video topic)

Keep it actionable, punchy, and formatted with clear headers and bullet points.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ contentBlueprint: response.text });
    } catch (e: any) {
      console.error("Content Ideas Error:", e);
      res.status(500).json({ error: e.message || "Failed to generate content blueprint" });
    }
  });

  app.post("/api/generate-icon", async (req, res) => {
    try {
      const { prompt } = req.body;
      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY, 
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } 
      });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: prompt || "A sleek minimal flat design logo avatar for a social media channel, vibrant but clean solid background, symmetrical, geometric.",
      });
      
      let base64Image = null;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
      
      if (!base64Image) {
        throw new Error("No image generated by the model.");
      }
      
      res.json({ imageUrl: base64Image });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || 'Failed to generate image' });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
