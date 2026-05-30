import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MOCK_VEHICLES } from "@/components/aulas-ao-vivo/mock-data";

const CENTER: [number, number] = [-23.5505, -46.6333];

function liveMarkerIcon() {
  return L.divIcon({
    className: "live-mini-map-marker",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    html: `<span class="live-mini-map-dot"></span>`,
  });
}

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length === 0) return;
    if (positions.length === 1) {
      map.setView(positions[0], 15);
      return;
    }
    map.fitBounds(L.latLngBounds(positions), { padding: [28, 28], maxZoom: 15 });
  }, [map, positions]);
  return null;
}

export function LiveMiniMap() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const liveVehicles = useMemo(
    () => MOCK_VEHICLES.filter((v) => v.status === "active" || v.status === "emergency"),
    [],
  );

  const positions = useMemo(
    () => liveVehicles.map((v) => [v.lat, v.lng] as [number, number]),
    [liveVehicles],
  );

  if (!ready) {
    return (
      <div className="live-mini-map-shell flex h-[220px] items-center justify-center rounded-2xl">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--ds-electric-green)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="live-mini-map-shell relative h-[220px] overflow-hidden rounded-2xl">
      <MapContainer
        center={CENTER}
        zoom={14}
        className="h-full w-full"
        zoomControl={false}
        attributionControl={false}
        dragging
        scrollWheelZoom={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <FitBounds positions={positions} />
        {liveVehicles.map((v) => (
          <Marker key={v.id} position={[v.lat, v.lng]} icon={liveMarkerIcon()} />
        ))}
      </MapContainer>
      <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-black/70 px-2 py-1 text-[10px] font-medium text-[var(--ds-electric-green)]">
        {liveVehicles.length} ao vivo
      </div>
    </div>
  );
}
