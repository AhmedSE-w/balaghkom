import {useState} from "react";
function Report() {
  const [here, setHere] = useState(null);
  const [message, setMessage] = useState("");

  const askLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => setHere({lat: position.coords.latitude, lng: position.coords.longitude}),
      () => setMessage("please allow your location")
    );
  };
  return (
    <form>
      <h1>Report a problem</h1>
      <input name="photo" type="file" accept="image/*" required />
      <textarea name="text" placeholder="What is the problem?" required />
      <button type="button" onClick={askLocation}>Use my location</button>
      {here && <p>{here.lat}, {here.lng}</p>}
      <button>Send</button>
      <p>{message}</p>
    </form>
  );
}

export default Report;