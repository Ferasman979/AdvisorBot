
# Lawyer Chatbot Web App

A simple web application that leverages Retrieval-Augmented Generation (RAG) and the Perplexity AI API to answer legal questions based strictly on a provided lawyer's document in `.docx` format.

## Features

- Extracts and chunks text from a `.docx` file with legal content.
- Backend retrieval of relevant document sections based on user queries.
- Uses Perplexity AI conversational API for generating accurate answers grounded in the document context.
- Frontend chat interface for seamless user interaction.
- Secure handling of API keys with environment variables.
- Easy deployment with Node.js backend and static frontend.

## Technologies

- Node.js, Express.js backend
- Perplexity AI API for chat completions
- Mammoth.js for `.docx` text extraction
- Plain JavaScript and HTML for frontend UI
- CORS and dotenv for security and environment configuration

## Usage

1. Add your own `.docx` document containing legal information about the lawyer.
2. Set your Perplexity API key in `.env`.
3. Run the Node.js server to serve API requests and handle document retrieval.
4. Open the frontend, ask legal questions, and get precise answers based on your document.

***
