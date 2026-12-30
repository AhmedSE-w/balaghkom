import {useState} from "react";
import ReportMap from "./ReportMap";
function Report() {
  const [here, setHere] = useState(null);
  const [pin, setPin] = useState(null);
  const [message, setMessage] = useState("");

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
  return (
    <form>
      <h1>Report a problem</h1>
      <input name="photo" type="file" accept="image/*" required />
      <textarea name="text" placeholder="What is the problem?" required />
      <button type="button" onClick={askLocation}>Use my location</button>
      {here && <ReportMap here={here} pin={pin} setPin={setPin} />}
      {pin && <p>{pin.lat}, {pin.lng}</p>}
      <button>Send</button>
      <p>{message}</p>
    </form>
  );
}

export default Report;