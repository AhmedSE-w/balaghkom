import {Link, useNavigate} from "react-router";
import {useState} from "react";
function Login() {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const res = await fetch("/api/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(data),
    });
    if (res.ok) {
      navigate("/report");
      return;
    }
    const result = await res.json();
    setMessage(result.error || result.message);
  };
  return (
    <form onSubmit={handleSubmit}>
      <h1>Log in</h1>
      <input name="phone" type="tel" placeholder="Phone" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>Log in</button>
      <p>{message}</p>
      <p>New here? <Link to ="/">Create account</Link></p>
    </form>
  );
}

export default Login;