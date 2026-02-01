import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());               
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

app.post("/api/chat", async (req, res) => {
  try {
    const { conversation } = req.body;

    const prompt = conversation
      .map(msg => `${msg.role}: ${msg.text}`)
      .join("\n");

    const result = await model.generateContent(prompt);

    res.json({
      reply: result.response.text()
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});
