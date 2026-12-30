import L from "leaflet";
import "leaflet/dist/leaflet.css";
import pinImage from "leaflet/dist/images/marker-icon.png";
import {MapContainer, TileLayer, Marker, Circle} from "react-leaflet";

const pinIcon = new L.Icon({iconUrl: pinImage, iconSize: [25, 41], iconAnchor: [12, 41]});

function ReportMap({here, pin, setPin, setMessage}) {
  const movePin = (event) => {
    const place = event.target.getLatLng();
    if (place.distanceTo(here) > 500) {
      event.target.setLatLng(pin);
      setMessage("the pin must stay within 500 meters of you");
      return;
    }
    setPin({lat: place.lat, lng: place.lng});
    setMessage("");
  };
  return (
    <MapContainer center={here} zoom={15}>
      <TileLayer attribution='&copy; <a
      href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 
      contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle center={here} radius={500} />
        <Marker position={pin} icon={pinIcon} draggable eventHandlers={{dragend: movePin}} />
        </MapContainer>
  );
}

export default ReportMap;