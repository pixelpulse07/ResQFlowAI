import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { RISK_COLORS, type ZoneStatus } from "../utils/simulation";

interface RescueZoneMapProps {
  zones: ZoneStatus[];
}

const DEMO_CENTER: [number, number] = [13.0827, 80.2707];

export function RescueZoneMap({ zones }: RescueZoneMapProps) {
  return (
    <div className="map-wrapper">
      <div className="map-legend" aria-label="Map risk level legend">
        <span className="legend-item">
          <span
            className="legend-dot"
            style={{ backgroundColor: RISK_COLORS.CRITICAL }}
            aria-hidden="true"
          />
          Critical (&ge; 70)
        </span>
        <span className="legend-item">
          <span
            className="legend-dot"
            style={{ backgroundColor: RISK_COLORS.HIGH }}
            aria-hidden="true"
          />
          High (40–69)
        </span>
        <span className="legend-item">
          <span
            className="legend-dot"
            style={{ backgroundColor: RISK_COLORS.LOW }}
            aria-hidden="true"
          />
          Low (&lt; 40)
        </span>
      </div>

      <div className="map-container-box">
        <MapContainer
          center={DEMO_CENTER}
          zoom={11}
          scrollWheelZoom={false}
          className="leaflet-map"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {zones.map((zone) => {
            const color = RISK_COLORS[zone.riskLevel];
            return (
              <CircleMarker
                key={zone.id}
                center={zone.coordinates}
                radius={zone.radius}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.55,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="map-popup">
                    <strong>{zone.name}</strong>
                    <div className="map-popup-status">{zone.summary}</div>
                    <p className="map-popup-detail">{zone.detail}</p>
                    <small className="map-popup-note">
                      Simulated demo zone — not a real emergency site.
                    </small>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      <ul className="zone-summary-list" aria-label="Simulated zone statuses">
        {zones.map((zone) => (
          <li key={zone.id} className="zone-summary-item">
            <span
              className="legend-dot"
              style={{ backgroundColor: RISK_COLORS[zone.riskLevel] }}
              aria-hidden="true"
            />
            <div>
              <strong>{zone.name}</strong>
              <span className="zone-summary-meta"> — {zone.summary}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
