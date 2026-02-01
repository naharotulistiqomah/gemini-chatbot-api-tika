document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  // Array to store the full conversation history
  let conversationHistory = [];

  /**
   * Appends a message to the chat box.
   * @param {string} sender - The sender of the message ('user' or 'bot').
   * @param {string} text - The message content.
   * @returns {HTMLElement} The created message element.
   */
  const addMessageToChatBox = (sender, text) => {
    const messageElement = document.createElement('div');
    // Using descriptive class names for styling
    messageElement.className = `message ${sender}-message`;
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    // Automatically scroll to the latest message
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  };

  /**
   * Formats the bot's response, converting basic Markdown to HTML.
   * @param {string} text - The raw text from the bot.
   * @returns {string} The formatted HTML string.
   */
  const formatResponse = (text) => {
    // Convert **text** to <strong>text</strong> for bolding.
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Convert *text* to <em>text</em> for italics.
    formattedText = formattedText.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Convert newlines to <br> tags for line breaks.
    formattedText = formattedText.replace(/\n/g, '<br>');
    return formattedText;
  };

  /**
   * Handles the form submission to send a message.
   */
  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const userText = userInput.value.trim();
    if (!userText) {
      return; // Do not send empty messages
    }

    // 1. Add user's message to the UI and conversation history
    addMessageToChatBox('user', userText);
    conversationHistory.push({ role: 'user', text: userText });
    userInput.value = ''; // Clear the input field

    // 2. Show a temporary "Thinking..." message from the bot
    const thinkingMessageElement = addMessageToChatBox('bot', 'Thinking...');
    thinkingMessageElement.classList.add('thinking');

    try {
      // 3. Send the entire conversation to the backend API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: conversationHistory
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok.');
      }

      const data = await response.json();

      // 4. Replace "Thinking..." with the actual response or an error message
      if (data && data.reply) {
        const formattedReply = formatResponse(data.reply);
        thinkingMessageElement.innerHTML = formattedReply; // Use innerHTML to render formatting
        // Add the raw AI's response to the history for the next turn
        conversationHistory.push({ role: 'model', text: data.reply });
      } else {
        thinkingMessageElement.textContent = 'Sorry, no response received.';
      }

    } catch (error) {
      console.error('Failed to get response:', error);
      thinkingMessageElement.textContent = 'Failed to get response from server.';
    } finally {
      // Clean up the temporary 'thinking' class regardless of outcome
      thinkingMessageElement.classList.remove('thinking');
    }
  });

  // --- THEME SWITCHER LOGIC ---
  const themeCheckbox = document.getElementById('theme-checkbox');
  const body = document.body;

  // Function to apply the saved or new theme
  const applyTheme = (isDark) => {
    body.classList.toggle('dark-mode', isDark);
    themeCheckbox.checked = isDark;
  };

  // On page load, check for a saved theme in localStorage
  const savedTheme = localStorage.getItem('theme');
  
  // If no theme is saved, check the OS preference. Otherwise, use the saved theme.
  if (savedTheme === null) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark);
  } else {
    applyTheme(savedTheme === 'dark');
  }

  // Add event listener for the theme toggle
  themeCheckbox.addEventListener('change', () => {
    const isDark = themeCheckbox.checked;
    applyTheme(isDark);
    // Save the user's preference to localStorage
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
});