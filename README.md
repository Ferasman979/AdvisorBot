
# Lawyer Chatbot Web App

A simple web application that leverages Retrieval-Augmented Generation (RAG) and the Perplexity AI API to answer legal questions based strictly on a provided lawyer's document in `.docx` format.
<img width="1914" height="860" alt="Screenshot 2025-09-29 134931" src="https://github.com/user-attachments/assets/7dcc4747-8e15-4dec-b7f3-d5f1f0a8262f" />

## Features

- Extracts and chunks text from a .docx file with legal content.

- Generates semantic embeddings with Hugging Face (sentence-transformers/all-MiniLM-L6-v2).

- Retrieves the most relevant chunks for a user’s question (semantic similarity search).

- Uses Perplexity AI conversational API for generating grounded answers based only on retrieved context.

- Frontend chat interface for seamless user interaction.

- Secure handling of API keys with environment variables (.env).

- Easy deployment with Node.js backend and static frontend.

## Technologies

- Backend: Node.js, Express.js

- Retrieval: Hugging Face Inference API (@huggingface/inference)

- Generation: Perplexity AI API

- Document parsing: Mammoth.js for .docx extraction

- Frontend: Plain JavaScript, HTML, and CSS

- Other utilities: CORS, dotenv, cosine-similarity

## Usage

1. Add your own `.docx` document containing legal information about the lawyer.
2. Set your Perplexity API key and Hugging Face token in `.env`.
3. Run the Node.js server to serve API requests and handle document retrieval.
4. Open the frontend, ask legal questions, and get precise answers based on your document.

***
