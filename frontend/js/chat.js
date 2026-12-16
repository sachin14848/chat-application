
const API_URL = 'http://localhost:4000/api/chat';

const token = localStorage.getItem('chat-token');

const loggedInUser = JSON.parse(
    localStorage.getItem('user') || '{}'
);

const CURRENT_USER_ID = Number(loggedInUser.id);

let conversations = [];
let selectedUser = null;

// Axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add authentication token automatically
api.interceptors.request.use(config => {
    if (!token) {
        throw new Error('Please login first.');
    }

    config.headers.Authorization = `Bearer ${token}`;
    return config;
});


// HTML escape
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}


// Format time
function formatTime(date) {
    return new Date(date).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });
}


// Error message
function getError(error) {
    return error.response?.data?.message ||
        error.message ||
        'Something went wrong';
}


// DOM elements
const conversationsList = document.getElementById('conversationsList');
const messagesContainer = document.getElementById('messagesContainer');
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const searchInput = document.getElementById('searchInput');


// 1. LOAD CONVERSATIONS
async function loadConversations() {
    try {
        conversationsList.innerHTML = `
            <div class="text-center p-4 text-muted">
                Loading conversations...
            </div>
        `;

        const response = await api.get('/conversations');

        conversations = response.data.data || [];

        renderConversations(conversations);

    } catch (error) {
        console.error(error);

        conversationsList.innerHTML = `
            <div class="text-center text-danger p-3">
                ${escapeHTML(getError(error))}
            </div>
        `;
    }
}


// 2. RENDER CONVERSATIONS
function renderConversations(data) {

    if (!data.length) {
        conversationsList.innerHTML = `
            <div class="text-center text-muted p-4">
                <i class="bi bi-chat-dots fs-1"></i>
                <p>No conversations found.</p>
            </div>
        `;
        return;
    }

    conversationsList.innerHTML = data.map(item => {

        const user = item.user;
        const lastMessage = item.lastMessage;

        if (!user || !lastMessage) return '';

        const isSent =
            Number(lastMessage.senderId) === CURRENT_USER_ID;

        const isActive =
            Number(selectedUser?.id) === Number(user.id);

        return `
            <div class="conversation-item d-flex align-items-center
                ${isActive ? 'active' : ''}"
                data-user-id="${Number(user.id)}">

                <img
                    src="https://i.pravatar.cc/150?u=${Number(user.id)}"
                    class="avatar"
                    alt="Profile"
                >

                <div class="ms-3 flex-grow-1 overflow-hidden">

                    <div class="d-flex justify-content-between">
                        <strong>${escapeHTML(user.name)}</strong>

                        <small class="text-muted">
                            ${formatTime(item.lastMessageTime)}
                        </small>
                    </div>

                    <small class="text-muted text-truncate d-block">
                        ${isSent ? 'You: ' : ''}
                        ${escapeHTML(lastMessage.message)}
                    </small>

                </div>
            </div>
        `;
    }).join('');
}


// 3. OPEN CONVERSATION
async function openConversation(user) {

    selectedUser = user;

    renderConversations(conversations);

    document.getElementById('chatName').textContent = user.name;

    document.getElementById('chatAvatar').src =
        `https://i.pravatar.cc/150?u=${Number(user.id)}`;

    document.getElementById('chatStatus').textContent =
        'Conversation';

    messageInput.disabled = false;
    sendButton.disabled = false;

    messagesContainer.innerHTML = `
        <div class="text-center text-muted p-4">
            Loading messages...
        </div>
    `;

    try {
        const response = await api.get(
            `/${user.id}/messages`,
            {
                params: {
                    page: 1,
                    limit: 50
                }
            }
        );

        // Avoid showing stale results if user switches conversation
        if (Number(selectedUser?.id) !== Number(user.id)) return;

        renderMessages(response.data.data || []);

    } catch (error) {
        console.error(error);

        messagesContainer.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(getError(error))}
            </div>
        `;
    }
}


// 4. RENDER MESSAGES
function renderMessages(messages) {

    if (!messages.length) {
        messagesContainer.innerHTML = `
            <div class="text-center text-muted mt-5">
                <i class="bi bi-chat-square-text fs-1"></i>
                <p>No messages yet. Say hello!</p>
            </div>
        `;
        return;
    }

    messagesContainer.innerHTML = messages.map(msg => {

        const isSent =
            Number(msg.senderId) === CURRENT_USER_ID;

        return `
            <div class="message-row ${isSent ? 'sent' : ''}">

                <div>

                    <div class="message-bubble">
                        ${escapeHTML(msg.message)}
                    </div>

                    <div class="message-time">

                        ${formatTime(msg.createdAt)}

                        ${isSent ? `
                            <button
                                class="btn btn-sm text-danger p-0 ms-2 delete-message"
                                data-message-id="${Number(msg.id)}"
                                title="Delete message">
                                <i class="bi bi-trash"></i>
                            </button>
                        ` : ''}

                    </div>

                </div>

            </div>
        `;
    }).join('');

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
}


// 5. SEND MESSAGE
messageForm.addEventListener('submit', async event => {

    event.preventDefault();

    const message = messageInput.value.trim();

    if (!message || !selectedUser) return;

    const receiver = selectedUser;

    try {
        sendButton.disabled = true;

        await api.post('/send', {
            receiverId: receiver.id,
            message
        });

        messageInput.value = '';

        // Reload current conversation
        const response = await api.get(
            `/${receiver.id}/messages`,
            {
                params: {
                    page: 1,
                    limit: 50
                }
            }
        );

        if (Number(selectedUser?.id) === Number(receiver.id)) {
            renderMessages(response.data.data || []);
        }

        await loadConversations();

    } catch (error) {
        console.error(error);
        alert(getError(error));

    } finally {
        sendButton.disabled = !selectedUser;
    }
});


// 6. SELECT CONVERSATION
conversationsList.addEventListener('click', event => {

    const item = event.target.closest('[data-user-id]');

    if (!item) return;

    const userId = Number(item.dataset.userId);

    const conversation = conversations.find(
        item => Number(item.user.id) === userId
    );

    if (conversation) {
        openConversation(conversation.user);
    }
});


// 7. SEARCH CONVERSATIONS
searchInput.addEventListener('input', event => {

    const search = event.target.value.toLowerCase().trim();

    const filtered = conversations.filter(item =>
        item.user?.name?.toLowerCase().includes(search)
    );

    renderConversations(filtered);
});


// 8. DELETE MESSAGE
messagesContainer.addEventListener('click', async event => {

    const button = event.target.closest('.delete-message');

    if (!button) return;

    const messageId = Number(button.dataset.messageId);

    if (!confirm('Are you sure you want to delete this message?')) {
        return;
    }

    try {
        await api.delete(`/message/${messageId}`);

        const response = await api.get(
            `/${selectedUser.id}/messages`,
            {
                params: {
                    page: 1,
                    limit: 50
                }
            }
        );

        renderMessages(response.data.data || []);

        await loadConversations();

    } catch (error) {
        console.error(error);
        alert(getError(error));
    }
});


// 9. LOGOUT
document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    window.location.href = './login.html';
});


// 10. INITIALIZE
async function initChat() {
    

    if (!token) {
        alert('Please login first.');
        window.location.href = './login.html';
        return;
    }

    document.getElementById('currentUserName').textContent =
        loggedInUser.name || 'My Account';

    await loadConversations();
}

initChat();
