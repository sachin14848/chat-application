const API_URL = "http://localhost:4000/api";

const token = localStorage.getItem("chat-token");

const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");

const CURRENT_USER_ID = Number(loggedInUser.id);

let conversations = [];
let selectedUser = null;

// Axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add authentication token automatically
api.interceptors.request.use((config) => {
  if (!token) {
    throw new Error("Please login first.");
  }

  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// DOM elements
const conversationsList = document.getElementById("conversationsList");
const messagesContainer = document.getElementById("messagesContainer");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const searchInput = document.getElementById("searchInput");

// 4. RENDER MESSAGES
// Logged-in user
const currentUser = {
  id: localStorage.getItem("id"),
  username: localStorage.getItem("username"),
};

function renderMessages({ message, username, senderId, createdAt }) {
  if (!message || !message.trim()) return;

  // Remove empty state
  const emptyState = messagesContainer.querySelector(".chat-empty");

  if (emptyState) {
    emptyState.remove();
  }

  // Identify sender using ID
  const isOwnMessage = Number(senderId) === Number(currentUser.id);

  // Create message row
  const messageRow = document.createElement("div");

  messageRow.className = `message-row ${isOwnMessage ? "sent" : "received"}`;

  // Username
  const messageUsername = document.createElement("div");
  messageUsername.className = "message-username";
  messageUsername.textContent = isOwnMessage
    ? "You"
    : username || "Unknown User";

  // Message bubble
  const messageBubble = document.createElement("div");
  messageBubble.className = "message-bubble";
  messageBubble.textContent = message;

  // Message time
  const messageTime = document.createElement("div");
  messageTime.className = "message-time";

  const date = createdAt ? new Date(createdAt) : new Date();

  messageTime.textContent = !isNaN(date.getTime())
    ? date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  // Append elements
  messageRow.append(messageUsername, messageBubble, messageTime);

  messagesContainer.appendChild(messageRow);

  // Auto scroll
  messagesContainer.scrollTo({
    top: messagesContainer.scrollHeight,
    behavior: "smooth",
  });
}

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

const socket = io("http://localhost:4000", {
  auth: {
    token,
  },
});

async function handleSearch(event) {
  event.preventDefault();

  try {
    const email = event.target.value;
    if (!email.trim()) return;
    // const res = await api.get("/user/email");
    // const myEmail = res.data.data.email;
    // if (!myEmail) {
    //   alert("User not login!!");
    //   return;
    // }
    // const roomName = [myEmail, email].sort().join("-");
    socket.emit("join-room", email);
    window.roomName = email;

    alert("i join a room " + email);
  } catch (error) {
    alert(error?.response?.data.message || error.message || "Network Error");
  }
}

// 9. LOGOUT
document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("chat-token");
  localStorage.removeItem("id");
  localStorage.removeItem("username");

  window.location.href = "./login.html";
});

socket.on("new-message", (data) => {
  renderMessages(data);
});

sendButton.addEventListener("click", (event) => {
  event.preventDefault();
  const msg = messageInput.value;
  socket.emit("new-message", { message: msg, roomName: window.roomName });
  messageInput.value = ''
  messageInput.focus();
});
