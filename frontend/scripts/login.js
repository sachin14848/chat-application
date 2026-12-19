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
  } catch (error) {
    alert(error.data.data.message || error.message || "Error Login");
  }
}
