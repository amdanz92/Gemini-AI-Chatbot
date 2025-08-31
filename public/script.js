const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage({ sender, text, isLoading = false }) {
  const messageRow = document.createElement('div');
  messageRow.classList.add('message-row', sender);

  const messageBubble = document.createElement('div');
  messageBubble.classList.add('message', sender);

  if (isLoading) {
    messageBubble.classList.add('loading');
    messageBubble.innerHTML = `
      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;
  } else {
    // Process newlines to <br> for proper rendering
    messageBubble.innerHTML = text.replace(/\n/g, '<br>');
  }

  messageRow.appendChild(messageBubble);
  chatBox.appendChild(messageRow);
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageBubble;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage({ sender: 'user', text: userMessage });
  input.value = '';

  // Show a temporary loading animation and get a reference to the bubble
  const thinkingMessage = appendMessage({ sender: 'bot', isLoading: true });

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      // Throw an error to be caught by the catch block
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();

    // Update the loading message with the actual response
    thinkingMessage.classList.remove('loading');
    if (data && data.result) {
      thinkingMessage.innerHTML = data.result.replace(/\n/g, '<br>');
    } else {
      // Handle cases where the response is successful but has no result
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Failed to get response:', error);
    // Update the loading message to show an error
    thinkingMessage.classList.remove('loading');
    thinkingMessage.textContent = 'Failed to get response from server.';
  }
});
