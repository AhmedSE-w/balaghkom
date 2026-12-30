import {Link} from "react-router";
import {useState} from "react";
function Signup() {
  const [message, setMessage] = useState("");
  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(data),
    });
    const result = await res.json();
    setMessage(result.error || result.message);
  };
  return (
    <form onSubmit={handleSubmit}>
      <h1>Create account</h1>
      <input name="name" type="text" placeholder="Name" required />
      <input name="phone" type="tel" placeholder="Phone" required />
      <input name="email" type="email" placeholder="Email optional" />
      <input name="password" type="password" placeholder="Password" required />
      <button>Sign up</button>
      <p>{message}</p>
      <p>Have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}

export default Signup;