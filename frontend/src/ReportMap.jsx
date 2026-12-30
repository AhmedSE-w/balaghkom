import L from "leaflet";
import "leaflet/dist/leaflet.css";
import pinImage from "leaflet/dist/images/marker-icon.png";
import {MapContainer, TileLayer, Marker} from "react-leaflet";

const pinIcon = new L.Icon({iconUrl: pinImage, iconSize: [25, 41], iconAnchor: [12, 41]});

function ReportMap({here, pin, setPin}) {
  const movePin = (event) => {
    const place = event.target.getLatLng();
    setPin({lat: place.lat, lng: place.lng});
  };
  return (
    <MapContainer center={here} zoom={15}>
      <TileLayer attribution='&copy; <a
      href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 
      contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={pin} icon={pinIcon} draggable eventHandlers={{dragend: movePin}} />
        </MapContainer>
  );
}

export default ReportMap;