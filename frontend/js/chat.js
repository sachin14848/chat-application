const API_URL = "http://localhost:4000/api";

const token = localStorage.getItem("chat-token");

const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");

const CURRENT_USER_ID = Number(loggedInUser.id);

document.addEventListener("DOMContentLoaded", () => loadUsers());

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
const typingIndicator = document.getElementById("typingIndicator");

const loadUsers = async () => {
  try {
    const response = await api.get("/chat/conversations");
    console.log("current User: ", currentUser);

    conversations = response?.data?.data || [];

    renderUsers();
  } catch (error) {
    console.error(
      "Users:",
      error.response?.data?.message || error.message || error,
    );

    conversationsList.innerHTML = `
            <div class="text-center text-danger p-4">
                <i class="bi bi-exclamation-circle fs-4"></i>
                <p class="mt-2 mb-0">Failed to load users.</p>
                <button class="btn btn-sm btn-outline-primary mt-2"
                    onclick="loadUsers()">
                    Retry
                </button>
            </div>
        `;
  }
};

const renderUsers = () => {
  conversationsList.innerHTML = "";

  if (!conversations.length) {
    conversationsList.innerHTML = `
            <div class="text-center text-muted p-4">
                <i class="bi bi-chat-dots fs-2"></i>
                <p class="mt-2">No users found.</p>
            </div>
        `;
    return;
  }

  conversations.forEach((user) => {
    const li = document.createElement("div");

    li.className = `conversation-item ${
      selectedUser?.id === user.id ? "active" : ""
    }`;

    const initials = user.name
      .split(" ")
      .map((name) => name.charAt(0))
      .slice(0, 2)
      .join("");

    li.innerHTML = `
            <div class="user-avatar">
                ${initials}
            </div>

            <div class="conversation-info">
                <div class="conversation-name">
                    ${escapeHTML(user.name)}
                </div>

                <div class="conversation-last-message">
                    User ID: ${user.id}
                </div>
            </div>

            <div class="conversation-meta">
                <i class="bi bi-chevron-right"></i>
            </div>
        `;

    li.addEventListener("click", () => {
      selectUser(user);
    });

    conversationsList.appendChild(li);
  });
};

const selectUser = async (user) => {
  if (selectedUser?.id === user.id) return;
  selectedUser = user;

  //   renderUsers();
  let roomName = user.roomName;

  socket.emit("join-room", roomName);
  window.roomName = roomName;

  loadMessages(roomName);
};

let currentMessageRequest = 0;

const loadMessages = async (roomName) => {
  const requestId = ++currentMessageRequest;

  messagesContainer.innerHTML = `
        <div class="text-center text-muted p-3">
            Loading messages...
        </div>
    `;

  try {
    const response = await api.get(`/chat/${roomName}/messages`);

    // Ignore outdated API responses
    if (requestId !== currentMessageRequest) return;

    const messages = response?.data?.data || [];

    messagesContainer.innerHTML = "";

    if (!messages.length) {
      messagesContainer.innerHTML = `
                <div class="text-center text-muted p-4">
                    No messages yet.
                </div>
            `;
      return;
    }

    messages.forEach(renderMessages);
  } catch (error) {
    if (requestId !== currentMessageRequest) return;

    console.error("Messages:", error.response?.data?.message || error.message);
  }
};

// 4. RENDER MESSAGES
// Logged-in user
const currentUser = {
  id: localStorage.getItem("id"),
  username: localStorage.getItem("username"),
};

function renderMessages({
  message,
  username,
  senderId,
  createdAt,
  url,
  mimetype,
  originalName,
}) {
  // Allow text-only, media-only, or both
  if (!message?.trim() && !url) return;

  // Remove empty state
  const emptyState = messagesContainer.querySelector(".chat-empty");

  if (emptyState) {
    emptyState.remove();
  }

  const isOwnMessage = Number(senderId) === Number(currentUser.id);

  // Message row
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

  // Text message
  if (message?.trim()) {
    const messageText = document.createElement("div");
    messageText.className = "message-text";
    messageText.textContent = message;

    messageBubble.appendChild(messageText);
  }

  // Media attachment
  if (url && mimetype) {
    // alert(url);
    const mediaContainer = document.createElement("div");
    mediaContainer.className = "message-media mt-2";

    // Image
    if (mimetype.startsWith("image/")) {
      const img = document.createElement("img");

      img.src = url;
      img.alt = originalName || "Shared image";
      img.className = "chat-image img-fluid rounded";
      img.loading = "lazy";
    //   alert("image");
      mediaContainer.appendChild(img);
    }

    // Video
    else if (mimetype.startsWith("video/")) {
      const video = document.createElement("video");

      video.src = url;
      video.controls = true;
      video.preload = "metadata";
      video.className = "chat-video rounded";

      mediaContainer.appendChild(video);
    }

    // PDF
    else if (mimetype === "application/pdf") {
      const link = document.createElement("a");

      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "chat-file-link";

      link.innerHTML = `
        <i class="bi bi-file-earmark-pdf text-danger fs-4"></i>
        <span>${escapeHTML(originalName || "View PDF")}</span>
      `;

      mediaContainer.appendChild(link);
    }

    // Other documents
    else {
      const link = document.createElement("a");

      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "chat-file-link";

      link.innerHTML = `
        <i class="bi bi-file-earmark-text fs-4"></i>
        <span>${escapeHTML(originalName || "Download file")}</span>
      `;

      mediaContainer.appendChild(link);
    }

    messageBubble.appendChild(mediaContainer);
  }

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
  // alert(message)
  try {
    // if (selectedUser === null) {
    //   alert("user not selected");
    //   return;
    // }
    const email = event.target.value;
    if (!email.trim()) {
      alert("enter email");
      return;
    }
    await api.post("/chat/room", {
      receiverEmail: email,
    });

    alert("Room is created!!" + email);
  } catch (error) {
    console.log(error.response?.data?.error.message);
    alert(
      error.response?.data?.error.message || error.message || "Network Error",
    );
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
  if (!msg || !window.roomName) return;
  socket.emit("new-message", { message: msg, roomName: window.roomName });
  messageInput.value = "";
  messageInput.focus();
});

var isTyping = false;

socket.on("user-typing", ({ username, roomName }) => {
  if (roomName !== window.roomName) return;

  typingIndicator.textContent = `${username} is typing...`;
  typingIndicator.style.display = "block";
});

socket.on("user-stop-typing", ({ roomName }) => {
  if (roomName !== window.roomName) return;

  typingIndicator.style.display = "none";
});

messageInput.addEventListener("input", () => {
  if (!window.roomName) return;

  // Broadcast typing-start only once
  if (!isTyping) {
    isTyping = true;

    socket.emit("typing-start", {
      roomName: window.roomName,
      username: currentUser.username,
    });
  }

  clearTimeout(typingTimeout);

  // Stop typing after 1.5 seconds of inactivity
  typingTimeout = setTimeout(() => {
    stopTyping();
  }, 500);
});

function stopTyping() {
  if (!isTyping || !window.roomName) return;

  isTyping = false;

  socket.emit("typing-stop", {
    roomName: window.roomName,
    username: currentUser.username,
  });
}

const mediaButton = document.getElementById("mediaButton");
const mediaInput = document.getElementById("mediaInput");
const messageError = document.getElementById("messageError");

mediaButton.addEventListener("click", () => {
  mediaInput.click();
});

mediaInput.addEventListener("change", async () => {
  const file = mediaInput.files[0];

  if (!file) return;

  if (!window.roomName) {
    messageError.textContent = "Please select a conversation first.";
    mediaInput.value = "";
    return;
  }

  try {
    messageError.textContent = "Uploading media...";

    const formData = new FormData();
    formData.append("file", file);

    const token = localStorage.getItem("token");

    const response = await fetch("http://localhost:4000/api/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Upload failed");
    }

    const attachment = result.data;

    // Send uploaded media information through Socket.IO
    socket.emit("new-message", {
      message: null,
      roomName: window.roomName,
      attachment,
    });

    messageError.textContent = "";
  } catch (error) {
    console.error("Media upload error:", error);
    messageError.textContent = error.message;
  } finally {
    mediaInput.value = "";
  }
});

let typingTimeout;
let currentRequest = null;
const suggestionContainer = document.getElementById("aiSuggestions");
messageInput.addEventListener("input", () => {
  clearTimeout(typingTimeout);

  if (currentRequest) {
    currentRequest.abort();
  }

  const message = messageInput.value.trim();

  suggestionContainer.innerHTML = "";

  if (message.length < 5) return;

  typingTimeout = setTimeout(async () => {
    currentRequest = new AbortController();

    try {
      const response = await api.post("/ai/predictive-typing", { message });

      if (messageInput.value.trim() !== message) return;

      showSuggestions(response.data.data);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error(error);
      }
    }
  }, 700);
});


function showSuggestions(suggestions) {
  suggestionContainer.innerHTML = "";

  suggestions.forEach((suggestion) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "btn btn-sm btn-outline-primary me-2 mb-2";
    button.textContent = suggestion;

    button.addEventListener("click", () => {
      messageInput.value +=
        (messageInput.value.endsWith(" ") ? "" : " ") + suggestion;

      messageInput.focus();
      suggestionContainer.innerHTML = "";
    });

    suggestionContainer.appendChild(button);
  });
}