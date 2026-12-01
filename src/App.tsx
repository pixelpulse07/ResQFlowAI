import { useState } from "react";
import { IncidentPanel } from "./components/IncidentPanel";
import "./App.css";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

export default function App() {
  const [flood, setFlood] = useState(55);
  const [people, setPeople] = useState(120);
  const [boats, setBoats] = useState(8);
  const [blocked, setBlocked] = useState(3);

  const risk = Math.min(
    100,
    Math.round(flood * 0.45 + people * 0.25 + blocked * 5 - boats * 2)
  );

  const riskLevel =
    risk >= 70 ? "CRITICAL" : risk >= 40 ? "HIGH" : "MODERATE";

  const recommendation =
    risk >= 70
      ? "Deploy available rescue boats and evacuate high-risk zones."
      : risk >= 40
      ? "Prioritize vulnerable people and prepare additional rescue teams."
      : "Monitor water levels and keep rescue teams on standby.";

  const cardStyle = {
    background: "#111c2e",
    border: "1px solid #26364d",
    borderRadius: 12,
    padding: 20,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#08111f",
        color: "#f4f7fb",
        padding: 28,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <header>
        <p style={{ color: "#38bdf8", letterSpacing: 2 }}>RESQFLOW AI</p>
        <h1>Disaster Response Command Center</h1>
        <p style={{ color: "#94a3b8" }}>
          Live flood-response simulation
        </p>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginTop: 24,
        }}
      >
        {[
          ["Risk Score", `${risk}/100`, riskLevel],
          ["People Needing Rescue", people, "Residents at risk"],
          ["Rescue Boats Available", boats, "Ready for deployment"],
          ["Blocked Roads", blocked, "Routes affected"],
        ].map(([title, value, subtitle]) => (
          <div key={title} style={cardStyle}>
            <p style={{ color: "#94a3b8" }}>{title}</p>
            <h2 style={{ fontSize: 30 }}>{value}</h2>
            <small style={{ color: "#38bdf8" }}>{subtitle}</small>
          </div>
        ))}
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 16,
          marginTop: 20,
        }}
      >
        <div style={cardStyle}>
          <h2>Live Scenario Controls</h2>

          <label>Flood severity: {flood}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={flood}
            onChange={(e) => setFlood(Number(e.target.value))}
            style={{ width: "100%", margin: "12px 0 22px" }}
          />

          <label>People needing rescue: {people}</label>
          <input
            type="range"
            min="0"
            max="500"
            step="10"
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            style={{ width: "100%", margin: "12px 0 22px" }}
          />

          <label>Available boats: {boats}</label>
          <input
            type="range"
            min="0"
            max="30"
            value={boats}
            onChange={(e) => setBoats(Number(e.target.value))}
            style={{ width: "100%", margin: "12px 0 22px" }}
          />

          <label>Blocked roads: {blocked}</label>
          <input
            type="range"
            min="0"
            max="10"
            value={blocked}
            onChange={(e) => setBlocked(Number(e.target.value))}
            style={{ width: "100%", margin: "12px 0" }}
          />
        </div>

        <div style={cardStyle}>
          <h2>AI Risk Assessment</h2>

          <div
            style={{
              height: 12,
              background: "#26364d",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${risk}%`,
                height: "100%",
                background:
                  risk >= 70
                    ? "#ef4444"
                    : risk >= 40
                    ? "#f59e0b"
                    : "#22c55e",
              }}
            />
          </div>

          <h1 style={{ fontSize: 42 }}>{risk}%</h1>
          <p>{riskLevel} RISK</p>
          <hr style={{ borderColor: "#26364d", margin: "24px 0" }} />

          <h3>Recommended Action</h3>
          <p style={{ color: "#cbd5e1", lineHeight: 1.6 }}>
            {recommendation}
          </p>

          <small style={{ color: "#64748b" }}>
            Demo simulation — not for real emergency decisions.
          </small>
        </div>
      </section>

      {/* Supabase incident reporting panel */}
      <div style={{ marginTop: 20 }}>
        <IncidentPanel />
      </div>

      <section style={{ ...cardStyle, marginTop: 20 }}>
        <h2>Rescue Zone Map</h2>
        <p style={{ color: "#94a3b8" }}>
          Demo map — markers show simulated response zones.
        </p>

        <MapContainer
          center={[13.0827, 80.2707]}
          zoom={11}
          style={{ height: 360, width: "100%", borderRadius: 10 }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <CircleMarker
            center={[13.0827, 80.2707]}
            radius={14}
            pathOptions={{
              color: "#ef4444",
              fillColor: "#ef4444",
              fillOpacity: 0.6,
            }}
          >
            <Popup>High-risk zone — prioritize rescue</Popup>
          </CircleMarker>

          <CircleMarker
            center={[13.05, 80.22]}
            radius={10}
            pathOptions={{
              color: "#f59e0b",
              fillColor: "#f59e0b",
              fillOpacity: 0.6,
            }}
          >
            <Popup>Medium-risk zone — monitor conditions</Popup>
          </CircleMarker>

          <CircleMarker
            center={[13.11, 80.29]}
            radius={8}
            pathOptions={{
              color: "#22c55e",
              fillColor: "#22c55e",
              fillOpacity: 0.6,
            }}
          >
            <Popup>Rescue staging area</Popup>
          </CircleMarker>
        </MapContainer>
      </section>
    </main>
  );
}