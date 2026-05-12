const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

const conversation = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();

  if (!userMessage) return;

  // Tampilkan pesan user
  appendMessage("user", userMessage);

  // Simpan ke conversation
  conversation.push({
    role: "user",
    text: userMessage,
  });

  // Kosongkan input
  input.value = "";

  // Tampilkan placeholder bot
  const thinkingMessage = appendMessage("bot", "Thinking...");

  try {
    // Kirim request ke backend
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversation: conversation,
      }),
    });

    // Cek response valid atau tidak
    if (!response.ok) {
      throw new Error("Server error");
    }

    const data = await response.json();

    // Ambil hasil response Gemini
    const aiReply = data.result;

    if (aiReply) {
      // Simpan balasan AI ke conversation
      conversation.push({
        role: "model",
        text: aiReply,
      });

      // Ganti pesan Thinking...
      thinkingMessage.textContent = aiReply;
    } else {
      thinkingMessage.textContent = "Sorry, no response received.";
    }
  } catch (error) {
    console.error("Error:", error);
    thinkingMessage.textContent = "Failed to get response from server.";
  }

  // Auto scroll ke bawah
  chatBox.scrollTop = chatBox.scrollHeight;
});

function appendMessage(sender, text) {
  const message = document.createElement("div");

  message.classList.add("message", sender);
  message.textContent = text;

  chatBox.appendChild(message);

  // Auto scroll
  chatBox.scrollTop = chatBox.scrollHeight;

  return message;
}
