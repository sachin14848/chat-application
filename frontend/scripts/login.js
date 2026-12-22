const BASE_URL = "http://localhost:4000/api";

async function handleLogin(event) {
  event.preventDefault();
  try {
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    const res = await axios.post(`${BASE_URL}/login`, data);
    localStorage.setItem("chat-token", res.data.data.token);
    localStorage.setItem("id", res.data.data.id);
    localStorage.setItem("username", res.data.data.name);
    window.location.href = './chat.html'
    alert("User Login Success!!!");
  } catch (error) {
    alert(
      error.response?.data?.error.message || error.message || "Error Login",
    );
  }
}
