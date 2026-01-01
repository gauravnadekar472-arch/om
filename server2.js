import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// 🔴 API KEY CHECK
if (!OPENAI_API_KEY) {
  console.error("❌ OPENAI_API_KEY missing");
  process.exit(1);
}

// ⚡ FAST MIDDLEWARE
app.use(express.json({ limit: "1mb" }));
app.use(cors({
  origin: "*", // Netlify + testing dono allow
  methods: ["GET", "POST"],
}));

// ================= ROOT =================
app.get("/", (req, res) => {
  res.send("✅ EagleAI server running");
});

// ================= CHAT =================
app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body?.message;
    if (!message) {
      return res.status(400).json({ reply: "Message missing" });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // ⏱️ timeout

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Authorization": `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: "You are EagleAI. Reply short & fast." },
            { role: "user", content: message }
          ],
          temperature: 0.5,
          max_tokens: 200
        })
      }
    );

    clearTimeout(timeout);

    const data = await response.json();

    if (!data?.choices?.length) {
      console.error("❌ OpenAI error:", data);
      return res.status(500).json({ reply: "AI error" });
    }

    res.json({
      reply: data.choices[0].message.content.trim()
    });

  } catch (err) {
    console.error("❌ CHAT ERROR:", err.message);
    res.status(500).json({ reply: "Server error" });
  }
});

// ================= IMAGE =================
app.post("/api/image", async (req, res) => {
  try {
    const prompt = req.body?.prompt;
    if (!prompt) return res.status(400).json({ error: "Prompt missing" });

    const response = await fetch(
      "https://api.openai.com/v1/images/generations",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-image-1",
          prompt,
          size: "512x512"
        })
      }
    );

    const data = await response.json();

    if (!data?.data?.length) {
      console.error("❌ Image error:", data);
      return res.status(500).json({ error: "Image failed" });
    }

    res.json({ url: data.data[0].url });

  } catch (err) {
    console.error("❌ IMAGE ERROR:", err.message);
    res.status(500).json({ error: "Image error" });
  }
});

// ================= START =================
app.listen(PORT, () => {
  console.log(`🚀 EagleAI running on port ${PORT}`);
});
