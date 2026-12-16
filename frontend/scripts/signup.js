const BASE_URL = 'http://localhost:4000/api'

const handleSignUp = async (event)=> {
    event.preventDefault();
  try {
      const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    const res = await axios.post(`${BASE_URL}/sign-up`, data)
    alert(res.data.message || 'Signup success');
  } catch (error) {
    alert(error.data.data.message || error.message||'Error')
  }
    
}