const API_URL = "http://localhost:4000/api/chat";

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
function renderMessages({ message, username }) {
    console.log(message)
  if (!message.length) {
    messagesContainer.innerHTML = `
            <div class="text-center text-muted mt-5">
                <i class="bi bi-chat-square-text fs-1"></i>
                <p>No messages yet. Say hello!</p>
            </div>
        `;
    return;
  }
  const li = document.createElement("li");
  li.textContent = `name: ${username}, ${message}`;
  messagesContainer.appendChild(li);

  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

const socket = io("http://localhost:4000", {
  auth: {
    token,
  },
});

function handleSearch(event) {
  event.preventDefault();

  const email = event.target.value;
  if (!email.trim()) return;
  socket.emit("join-room", email);
  window.roomName = email;

  alert("i join a room " + email);
}

// 9. LOGOUT
document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "./login.html";
});

socket.on("new-message", (data) => {
  renderMessages(data);
});

sendButton.addEventListener("click", (event) => {
  event.preventDefault();
  const msg = messageInput.value;
  socket.emit("new-message", { message: msg, roomName: window.roomName });
  messageInput.focus();
});
