import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Layers } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { useTheme } from "@/components/theme/theme-provider";
import type { TrackingVehicle } from "./types";
import { buildVehicleMarkerHtml, getVehicleMarkerSize } from "./vehicle-marker-icon";

type MapTileStyle = "dark" | "light" | "satellite";

const TILE_URLS: Record<MapTileStyle, string> = {
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  light: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  satellite:
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
};

interface MapViewProps {
  vehicles: TrackingVehicle[];
  selectedVehicle: string | null;
  onSelectVehicle: (id: string) => void;
  center?: [number, number];
}

const LEGEND_STATUS = {
  active: "#4ade80",
  paused: "#fbbf24",
  emergency: "#ef4444",
} as const;

/** Apenas em aula (ao vivo) e alerta — pausados ficam fora do mapa. */
function isLiveOnMap(status: TrackingVehicle["status"]) {
  return status === "active" || status === "emergency";
}

function createVehicleIcon(
  vehicleId: string,
  status: TrackingVehicle["status"],
  isSelected: boolean,
  heading: number,
) {
  const isAlert = status === "emergency";
  const size = getVehicleMarkerSize(isSelected);

  return L.divIcon({
    className: isAlert ? "vehicle-marker vehicle-marker--alert" : "vehicle-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: buildVehicleMarkerHtml(vehicleId, status, isSelected, heading),
  });
}

function MapController({
  selectedVehicle,
  vehicles,
}: {
  selectedVehicle: string | null;
  vehicles: TrackingVehicle[];
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedVehicle) {
      const vehicle = vehicles.find((v) => v.id === selectedVehicle);
      if (vehicle) {
        map.flyTo([vehicle.lat, vehicle.lng], 16, { duration: 1 });
      }
    }
  }, [selectedVehicle, vehicles, map]);

  return null;
}

export function MapView({
  vehicles,
  selectedVehicle,
  onSelectVehicle,
  center = [-23.5505, -46.6333],
}: MapViewProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const baseStyle: MapTileStyle = isDark ? "dark" : "light";
  const [mapStyle, setMapStyle] = useState<MapTileStyle>(baseStyle);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    setMapReady(true);
  }, []);

  useEffect(() => {
    setMapStyle((prev) => (prev === "satellite" ? "satellite" : baseStyle));
  }, [baseStyle]);

  const tileUrl = TILE_URLS[mapStyle];

  const liveMapVehicles = useMemo(
    () => vehicles.filter((v) => isLiveOnMap(v.status)),
    [vehicles],
  );

  const toggleMapStyle = () => {
    setMapStyle((prev) => {
      if (prev === "satellite") return baseStyle;
      return "satellite";
    });
  };

  if (!mapReady) {
    return (
      <div className="w-full h-full bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Carregando mapa...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={center}
        zoom={14}
        className="w-full h-full z-0"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer key={mapStyle} url={tileUrl} />
        <MapController selectedVehicle={selectedVehicle} vehicles={liveMapVehicles} />

        {liveMapVehicles.map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicle;
          return (
            <Marker
              key={vehicle.id}
              position={[vehicle.lat, vehicle.lng]}
              icon={createVehicleIcon(vehicle.id, vehicle.status, isSelected, vehicle.heading)}
              eventHandlers={{
                click: () => onSelectVehicle(vehicle.id),
              }}
            >
              <Popup>
                <div className="p-3 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: LEGEND_STATUS[vehicle.status] }}
                    />
                    <span className="font-semibold text-sm">{vehicle.model}</span>
                    <span className="text-xs px-1.5 py-0.5 bg-secondary rounded">{vehicle.plate}</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p>
                      <span className="text-muted-foreground">Aluno:</span> {vehicle.student}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Instrutor:</span> {vehicle.instructor}
                    </p>
                    {vehicle.timeRemaining !== undefined && (
                      <p className="text-foreground font-medium mt-2">
                        {vehicle.timeRemaining} min restantes
                      </p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
        <button
          type="button"
          onClick={toggleMapStyle}
          className="w-10 h-10 bg-card/90 backdrop-blur rounded-lg border border-border shadow-lg flex items-center justify-center hover:bg-card transition-colors"
          aria-label="Alternar estilo do mapa"
        >
          <Layers className="w-5 h-5 text-foreground" />
        </button>
      </div>

      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur rounded-xl border border-border shadow-lg p-4 z-[1000]">
        <p className="text-xs font-medium text-foreground mb-3">Status dos Veiculos</p>
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ffffff] border border-border" />
            <span className="text-muted-foreground">Em aula (no mapa)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full border-2 border-[#ef4444] bg-transparent vehicle-marker-legend-pulse" />
            <span className="text-muted-foreground">Alerta (piscando)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-muted-foreground/40" />
            <span className="text-muted-foreground">Pausa (oculto no mapa)</span>
          </div>
        </div>
      </div>

      <div className="absolute top-4 left-4 bg-card/90 backdrop-blur rounded-xl border border-border shadow-lg px-4 py-2 z-[1000]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-foreground animate-pulse" />
            <span className="text-sm font-medium text-foreground">{liveMapVehicles.length}</span>
            <span className="text-xs text-muted-foreground">ao vivo no mapa</span>
          </div>
        </div>
      </div>
    </div>
  );
}
