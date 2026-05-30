import type { TrackingVehicle } from "./types";

/** Rotação: 0° = frente do veículo para o norte no mapa. */
const HEADING_OFFSET = 0;

function sanitizeId(id: string) {
  return id.replace(/[^a-zA-Z0-9_-]/g, "");
}

function markerColors(status: TrackingVehicle["status"], isSelected: boolean) {
  if (status === "emergency") {
    return {
      body: "#fff5f5",
      stroke: "#ef4444",
      glass: "#fca5a5",
      glassRear: "#f87171",
      wheel: "#1f2937",
    };
  }
  if (isSelected) {
    return {
      body: "#f7ffe0",
      stroke: "#b8e600",
      glass: "#d4ff00",
      glassRear: "#9db300",
      wheel: "#0f172a",
    };
  }
  return {
    body: "#ffffff",
    stroke: "#94a3b8",
    glass: "#1e293b",
    glassRear: "#334155",
    wheel: "#0f172a",
  };
}

function buildCarSvg(size: number, vehicleId: string, status: TrackingVehicle["status"], isSelected: boolean) {
  const c = markerColors(status, isSelected);
  const shadowId = `car-sh-${sanitizeId(vehicleId)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" role="presentation">
  <defs>
    <filter id="${shadowId}" x="-35%" y="-35%" width="170%" height="170%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#${shadowId})" fill="${c.body}" stroke="${c.stroke}" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">
    <path d="M32 7c-11.5 0-16 7.2-17.2 13.5L12 28v9l2.8 3.8V46c0 4.2 4.5 7 17.2 7s17.2-2.8 17.2-7v-5.2L52 37v-9l-2.8-7.5C48 14.2 43.5 7 32 7z"/>
    <path d="M32 13c-7.2 0-10.2 4.2-11.2 9.5h22.4C42.2 17.2 39.2 13 32 13z" fill="${c.glass}" stroke="none"/>
    <path d="M23 44h18v3.2c0 2.4-3.2 3.8-9 3.8s-9-1.4-9-3.8V44z" fill="${c.glassRear}" stroke="none" opacity="0.9"/>
    <rect x="9" y="24" width="7" height="14" rx="2.2" fill="${c.wheel}" stroke="${c.stroke}" stroke-width="1.2"/>
    <rect x="48" y="24" width="7" height="14" rx="2.2" fill="${c.wheel}" stroke="${c.stroke}" stroke-width="1.2"/>
    <path d="M28 46h8" stroke="${c.stroke}" stroke-width="1.5" opacity="0.35"/>
  </g>
</svg>`;
}

export function buildVehicleMarkerHtml(
  vehicleId: string,
  status: TrackingVehicle["status"],
  isSelected: boolean,
  heading: number,
): string {
  const size = getVehicleMarkerSize(isSelected);
  const rotation = heading + HEADING_OFFSET;
  const selectedClass = isSelected ? " vehicle-marker-inner--selected" : "";
  const isAlert = status === "emergency";
  const alertRing = isAlert
    ? `<span class="vehicle-marker-alert-ring" aria-hidden="true"></span>`
    : "";

  return `
    <div class="vehicle-marker-inner${selectedClass}" style="position:relative;width:${size}px;height:${size}px;">
      ${alertRing}
      <div class="vehicle-marker-rotate" style="width:100%;height:100%;transform:rotate(${rotation}deg);transform-origin:50% 50%;">
        ${buildCarSvg(size, vehicleId, status, isSelected)}
      </div>
    </div>
  `;
}

export function getVehicleMarkerSize(isSelected: boolean): number {
  return isSelected ? 58 : 50;
}
