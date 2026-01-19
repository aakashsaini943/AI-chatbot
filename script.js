const chatbody = document.querySelector(".chat-body");
const messageInput = document.querySelector(".message-input");
const sendMessageButton = document.querySelector("#send-message");

// API setup
const API_KEY = "AIzaSyAJa7q34L6bTvfb7ziHY_EzHEmoa0HPBeU"; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;

const userData = { message: null };

// Create message element with dynamic classes
const createMessageElement = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
};

// Generate bot response using API
const generateBotResponse = async (incomingMessageDiv) => {
  const messageElement = incomingMessageDiv.querySelector(".message-text");

  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: userData.message }],
        },
      ],
    }),
  };

  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, requestOptions);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error.message);

    // Extract and display bot's response text
    const apiResponseText =
      data.candidates?.[0]?.content?.parts?.[0]?.text
        ?.replace(/\*\*(.*?)\*\*/g, "$1")
        ?.trim() || "No response";

    messageElement.innerText = apiResponseText;
  } catch (error) {
    console.error("API Error:", error);
    messageElement.innerText = "⚠️ Something went wrong. Try again.";
  } finally {
    incomingMessageDiv.classList.remove("thinking");
  }
};

// Handle outgoing user message
const handleOutgoingMessage = (e) => {
  e.preventDefault();
  userData.message = messageInput.value.trim();
  if (!userData.message) return;
  messageInput.value = "";

  // Display user message
  const messageContent = `<div class="message-text"></div>`;
  const outgoingMessageDiv = createMessageElement(messageContent, "user-message");
  outgoingMessageDiv.querySelector(".message-text").textContent = userData.message;
  chatbody.appendChild(outgoingMessageDiv);
  chatbody.scrollTop = chatbody.scrollHeight;

  // Simulate bot thinking
  setTimeout(() => {
    const botContent = `
      <svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 1024 1024">
        <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9z"></path>
      </svg>
      <div class="message-text">
        <div class="thinking-indicator">
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        </div>
      </div>
    `;

    const incomingMessageDiv = createMessageElement(botContent, "bot-message", "thinking");
    chatbody.appendChild(incomingMessageDiv);
    chatbody.scrollTop = chatbody.scrollHeight;

    generateBotResponse(incomingMessageDiv);
  }, 600);
};

// Handle Enter key press
messageInput.addEventListener("keydown", (e) => {
  const userMessage = e.target.value.trim();
  if (e.key === "Enter" && userMessage) {
    e.preventDefault();
    handleOutgoingMessage(e);
  }
});

// Handle send button click
sendMessageButton.addEventListener("click", (e) => handleOutgoingMessage(e));
