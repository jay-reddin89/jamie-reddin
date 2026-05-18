const chatArea = document.getElementById('chat-area');
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const modelSelect = document.getElementById('model-select');
const welcome = document.getElementById('welcome');

const conversationHistory = [];
let isGenerating = false;

// Auto-resize textarea
messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
});

// Submit on Enter (Shift+Enter for newline)
messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
});

// Suggestion buttons
document.querySelectorAll('.suggestion-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        messageInput.value = btn.dataset.prompt;
        chatForm.dispatchEvent(new Event('submit'));
    });
});

// Form submit
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text || isGenerating) return;

    // Hide welcome screen
    if (welcome) welcome.remove();

    // Add user message
    appendMessage('user', text);
    conversationHistory.push({ role: 'user', content: text });

    // Clear input
    messageInput.value = '';
    messageInput.style.height = 'auto';

    // Generate response
    await generateResponse();
});

function appendMessage(role, content) {
    const msg = document.createElement('div');
    msg.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? 'U' : 'AI';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = formatContent(content);

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatArea.appendChild(msg);
    scrollToBottom();

    return bubble;
}

function createTypingIndicator() {
    const msg = document.createElement('div');
    msg.className = 'message ai';
    msg.id = 'typing-msg';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = 'AI';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = `
        <div class="typing-indicator">
            <span></span><span></span><span></span>
        </div>
    `;

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatArea.appendChild(msg);
    scrollToBottom();
}

function removeTypingIndicator() {
    const el = document.getElementById('typing-msg');
    if (el) el.remove();
}

async function generateResponse() {
    isGenerating = true;
    sendBtn.disabled = true;
    createTypingIndicator();

    const model = modelSelect.value;

    try {
        const messages = conversationHistory.map((m) => ({
            role: m.role,
            content: m.content,
        }));

        const response = await puter.ai.chat(messages, {
            model: model,
            stream: true,
        });

        removeTypingIndicator();

        let fullText = '';
        const bubble = appendMessage('ai', '');

        for await (const part of response) {
            const chunk = part?.text || '';
            fullText += chunk;
            bubble.innerHTML = formatContent(fullText);
            scrollToBottom();
        }

        if (!fullText) {
            bubble.innerHTML = '<span class="error-text">No response received. Try again.</span>';
        }

        conversationHistory.push({ role: 'assistant', content: fullText });
    } catch (err) {
        removeTypingIndicator();
        const errorMsg = err?.message || 'Something went wrong. Please try again.';
        appendMessage('ai', `<span class="error-text">${escapeHtml(errorMsg)}</span>`);
    } finally {
        isGenerating = false;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

function formatContent(text) {
    if (!text) return '';

    let html = escapeHtml(text);

    // Code blocks (```lang\ncode\n```)
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
        return `<pre><code>${code.trim()}</code></pre>`;
    });

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Line breaks
    html = html.replace(/\n/g, '<br>');

    return html;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function scrollToBottom() {
    chatArea.scrollTop = chatArea.scrollHeight;
}
