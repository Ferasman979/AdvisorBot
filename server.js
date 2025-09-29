require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const mammoth = require('mammoth');
const { HfInference } = require('@huggingface/inference');
const cosineSimilarity = require('cosine-similarity');
const fetch = require('node-fetch');

const app = express();
app.use(express.json());
app.use(cors());

const hf = new HfInference(process.env.HF_API_KEY);
const PERPLEXITY_KEY = process.env.PERPLEXITY_API_KEY;

let embeddedChunks = [];

// --- Chunk text (1000 chars with 200 overlap)
function chunkText(text, chunkSize = 700, overlap = 250) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end).trim());
    start += chunkSize - overlap;
  }
  return chunks;
}

// --- Load and embed docx at startup
async function loadAndEmbedDoc() {
  console.log("Loading lawyer_document.docx...");
  const buffer = fs.readFileSync("./lawyer_document.docx");
  const result = await mammoth.extractRawText({ buffer });
  const text = result.value;

  const chunks = chunkText(text);

  console.log(`Embedding ${chunks.length} chunks...`);

  for (const chunk of chunks) {
    const emb = await hf.featureExtraction({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: chunk,
    });
    embeddedChunks.push({ text: chunk, embedding: emb });
  }

  console.log("Document embedded and ready!");
}

// --- Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    let { question } = req.body;
if (!question) return res.status(400).json({ error: "Missing question" });

// normalize user query
const cleanQ = question.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase();

const qEmb = await hf.featureExtraction({
  model: "sentence-transformers/all-MiniLM-L6-v2",
  inputs: cleanQ,
});


    // 2. Find top chunks by cosine sim
    const scored = embeddedChunks.map(c => ({
      text: c.text,
      score: cosineSimilarity(qEmb, c.embedding),
    }));
    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 3);

    if (!top.length || top[0].score < 0.40) {
      return res.json({
        choices: [{ message: { content: "I could not find the answer in the provided document." } }],
      });
    }

    const context = top.map((c, i) => `Chunk ${i+1}:\n${c.text}`).join("\n\n---\n\n");

    // 3. Call Perplexity
    const resp = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${PERPLEXITY_KEY}`
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          { role: "system", content: "Answer ONLY using the provided context. If the wording in the context differs from the question, still use the closest relevant section. If no relevant section exists, say: 'I could not find the answer in the provided document.'" },
          { role: "user", content: `Context:\n${context}\n\nQuestion: ${question}` }
        ]
      })
    });

    if (!resp.ok) {
      const txt = await resp.text();
      console.error("Perplexity API error:", txt);
      return res.status(500).json({ error: "Perplexity error" });
    }

    const data = await resp.json();
    res.json(data);

  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

loadAndEmbedDoc().then(() => {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
});
