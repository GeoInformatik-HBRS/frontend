import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  GeoJSON,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { getTerritory } from '../api/territory'
import 'leaflet/dist/leaflet.css'

const locationIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41],
})

function LocationMarker({ value, onChange }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng

      onChange({
        lat,
        lon: lng,
      })
    },
  })

  if (!value) {
    return null
  }

  return (
    <Marker
      position={[value.lat, value.lon]}
      icon={locationIcon}
    />
  )
}

function MapCenter({ value }) {
  const map = useMap()

  useEffect(() => {
    if (value) {
      map.setView([value.lat, value.lon], 15)
    }
  }, [value, map])

  return null
}

export default function MapPicker({ value, onChange }) {
  const [territory, setTerritory] = useState(null)
  const [territoryError, setTerritoryError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getTerritory(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setTerritory(data)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setTerritoryError(true)
        }
      })

    return () => controller.abort()
  }, [])

  return (
    <>
      {territoryError && (
        <p role="status">
          Die Grenzen von Sankt Augustin konnten nicht geladen werden.
        </p>
      )}

      <MapContainer
        center={[50.77, 7.19]}
        zoom={13}
        className="map-picker"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {territory && (
          <GeoJSON
            data={territory}
            interactive={false}
            style={{
              color: '#2563eb',
              weight: 3,
              fillColor: '#2563eb',
              fillOpacity: 0.1,
            }}
          />
        )}

        <MapCenter value={value} />
        <LocationMarker
          value={value}
          onChange={onChange}
        />
      </MapContainer>
    </>
  )
}