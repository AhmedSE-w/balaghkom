import {useEffect, useState} from "react";
import {useNavigate} from "react-router";
import ReportMap from "./ReportMap";
function Report() {
  const [here, setHere] = useState(null);
  const [pin, setPin] = useState(null);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const checkLogin = async () => {
      const res = await fetch("/api/me");
      if (!res.ok) {
        navigate("/login");
        return;
      }
      const user = await res.json();
      setName(user.name);
    };
    checkLogin();
  }, [navigate]);

  const logOut = async () => {
    await fetch("/api/logout", {method: "POST"});
    navigate("/login");
  };
  const askLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const place = {lat: position.coords.latitude, lng: position.coords.longitude};
        setHere(place);
        setPin(place);
      },
      () => setMessage("please allow your location")
    );
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!pin) {
      setMessage("please add your location");
      return;
    }
    const data = new FormData(event.target);
    data.append("lat", pin.lat);
    data.append("lng", pin.lng);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      setMessage(result.error || result.message);
    } catch (error) {
      setMessage("something went wrong, please try again");
    }
  };
  return (
    <form onSubmit={handleSubmit}>
      <p>Hi, {name}</p>
      <button type="button" className="quiet" onClick={logOut}>Log out</button>
      <h1>Report a problem</h1>
      <input name="photo" type="file" accept="image/*" required />
      <textarea name="text" placeholder="What is the problem?" required />
      <button type="button" onClick={askLocation}>Use my location</button>
      {here && <ReportMap here={here} pin={pin} setPin={setPin} setMessage={setMessage} />}
      <button>Send</button>
      <p>{message}</p>
    </form>
  );
}

export default Report;