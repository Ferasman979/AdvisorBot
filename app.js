const chatOutput = document.getElementById('chat-output');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');

// Call backend API with user question only
async function callPerplexityAPI(question) {
  const response = await fetch('http://localhost:3000/api/chat', { // Replace with your backend URL
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });

  if (!response.ok) {
    return "Sorry, there was an error contacting the server.";
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "Sorry, I could not find an answer.";
}

// Display chat message in the page
function addMessage(text, className) {
  const div = document.createElement('div');
  div.classList.add('message', className);
  div.textContent = text;
  chatOutput.appendChild(div);
  chatOutput.scrollTop = chatOutput.scrollHeight;
}

// Handle user submitting a question
async function handleUserQuestion() {
  const question = chatInput.value.trim();
  if (!question) return;

  addMessage(question, 'user');
  chatInput.value = '';

  const answer = await callPerplexityAPI(question);
  addMessage(answer, 'bot');
}

// Event listeners for send button and enter key
sendBtn.addEventListener('click', handleUserQuestion);
chatInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') handleUserQuestion();
});
