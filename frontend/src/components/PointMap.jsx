import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { CITY } from "../config.js";
import { quietButtonStyle } from "./ui.jsx";

const pin = L.divIcon({
  className: "",
  iconSize: [36, 44],
  iconAnchor: [18, 42],
  html: `<svg viewBox="0 0 36 44" width="36" height="44" aria-hidden="true">
    <path d="M18 42S3 28 3 17a15 15 0 0 1 30 0c0 11-15 25-15 25z" fill="#1c1c1e" stroke="#fff" stroke-width="2"/>
    <circle cx="18" cy="17" r="5" fill="#fff"/>
  </svg>`,
});

// Shows one pin. With onPick, the visitor can also choose the point.
export default function PointMap({ point, onPick, label, className = "h-80" }) {
  const centre = point ?? CITY;

  return (
    <MapContainer
      center={[centre.lat, centre.lng]}
      zoom={point ? 15 : 13}
      scrollWheelZoom={Boolean(onPick)}
      className={`isolate w-full rounded-2xl ${className}`}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {point && <Marker position={[point.lat, point.lng]} icon={pin} title={label} alt={label} interactive={false} />}
      {point && <MoveTo point={point} />}
      {onPick && <PickPoint onPick={onPick} />}
    </MapContainer>
  );
}

// Moves the map when the point changes, but only if the pin is out of view.
function MoveTo({ point }) {
  const map = useMap();
  useEffect(() => {
    if (!map.getBounds().contains([point.lat, point.lng])) map.setView([point.lat, point.lng], 15);
  }, [map, point.lat, point.lng]);
  return null;
}

function PickPoint({ onPick }) {
  const pick = ({ lat, lng }) => onPick({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
  const map = useMapEvents({ click: (event) => pick(event.latlng.wrap()) });

  // For people who use a keyboard: move the map with the arrow keys, then press this button.
  return (
    <div className="absolute inset-x-0 bottom-7 z-[500] flex justify-center">
      <button
        type="button"
        ref={(element) => element && L.DomEvent.disableClickPropagation(element)}
        onClick={() => pick(map.getCenter().wrap())}
        className={quietButtonStyle}
      >
        Put the pin in the middle
      </button>
    </div>
  );
}
