import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.options("*", cors());
app.use(express.json());

// Root
app.get("/", (req, res) => {
  res.send("✅ EagleAI server is running");
});

// Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ reply: "Message missing" });

    // Test reply (no OpenAI yet)
    res.json({ reply: `🤖 EagleAI reply: ${message}` });

  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Server error" });
  }
});

// Image
app.post("/api/image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt missing" });

    res.json({
      url: "https://via.placeholder.com/512x512.png?text=EagleAI+Image"
    });

  } catch (err) {
    res.status(500).json({ error: "Image generation failed" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ EagleAI server running on port ${PORT}`);
});
