require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch'); // or Node 18+ native fetch without require
const cors = require('cors');
const fs = require('fs');
const mammoth = require('mammoth');

const app = express();
app.use(express.json());
app.use(cors());

let docTextChunks = [];

// Load .docx file as text and chunk it 
async function loadDocxAndChunk() {
  const buffer = fs.readFileSync('./lawyer_document.docx');
  const result = await mammoth.extractRawText({ buffer });
  const text = result.value;
  
  // Simple chunk function: break text into 500 char chunks
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    chunks.push(text.slice(start, start + 500));
    start += 500;
  }
  return chunks;
}

// Retrieve relevant chunks containing keywords from user query
function retrieveRelevantChunks(query) {
  const lowerQuery = query.toLowerCase();
  return docTextChunks.filter(chunk => chunk.toLowerCase().includes(lowerQuery)).slice(0, 3).join('\n');
}

// Load document chunks at server start
loadDocxAndChunk()
  .then(chunks => {
    docTextChunks = chunks;
    console.log('Document loaded and chunked');
  })
  .catch(err => {
    console.error('Error loading document:', err);
  });


app.post('/api/chat', async (req, res) => {
  const { question } = req.body;
  const apiKey = process.env.PERPLEXITY_API_KEY;

  // Retrieve context from document
  const context = retrieveRelevantChunks(question);

  try {
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'sonar', 
        messages: [
          { role: 'system', content: 'Answer using only the provided context.' },
          { role: 'user', content: `Context: ${context}\nQuestion: ${question}` }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Perplexity API error:', response.status, errText);
      return res.status(500).json({ error: 'Error from Perplexity API' });
    }

    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Server encountered an error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
