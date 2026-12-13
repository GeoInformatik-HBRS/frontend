import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

function LocationMarker({ value, onChange }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng;

      onChange({
        lat,
        lon: lng,
      });
    },
  });

  if (!value) {
    return null;
  }

  return <Marker position={[value.lat, value.lon]} />;
}

function MapCenter({ value }) {
  const map = useMap();

  useEffect(() => {
    if (value) {
      map.setView([value.lat, value.lon], 15);
    } else {
      map.setView([50.77, 7.19],13);
    }
  }, [value, map]);

  return null;
}

export default function MapPicker({ value, onChange }) {
  return (
    <MapContainer
      center={[50.77, 7.19]}
      zoom={13}
      style={{ height: "350px", width: "100%" }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapCenter value={value} />
      <LocationMarker value={value} onChange={onChange} />
    </MapContainer>
  );
}