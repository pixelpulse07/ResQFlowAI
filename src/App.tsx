import { useState } from "react";
import "./App.css";
import { MapErrorBoundary } from "./components/MapErrorBoundary";
import { RescueZoneMap } from "./components/RescueZoneMap";
import {
  calculateSimulation,
  DEFAULT_SCENARIO,
  INPUT_LIMITS,
  type ScenarioInputs,
} from "./utils/simulation";

interface SliderConfig {
  id: string;
  key: keyof ScenarioInputs;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

const SLIDERS: SliderConfig[] = [
  {
    id: "slider-flood",
    key: "floodSeverity",
    label: "Flood severity",
    unit: "%",
    ...INPUT_LIMITS.floodSeverity,
  },
  {
    id: "slider-people",
    key: "peopleNeedingRescue",
    label: "People needing rescue",
    unit: "",
    ...INPUT_LIMITS.peopleNeedingRescue,
  },
  {
    id: "slider-boats",
    key: "availableBoats",
    label: "Available rescue boats",
    unit: "",
    ...INPUT_LIMITS.availableBoats,
  },
  {
    id: "slider-blocked",
    key: "blockedRoads",
    label: "Blocked roads",
    unit: "",
    ...INPUT_LIMITS.blockedRoads,
  },
];

export default function App() {
  const [scenario, setScenario] = useState<ScenarioInputs>(DEFAULT_SCENARIO);

  const simulation = calculateSimulation(scenario);

  const handleSliderChange = (key: keyof ScenarioInputs, value: number) => {
    setScenario((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setScenario(DEFAULT_SCENARIO);
  };

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">ResQFlow AI</p>
          <h1 className="dashboard-title">Disaster Response Command Center</h1>
          <p className="dashboard-subtitle">
            Interactive flood-response coordination simulator for testing how
            water severity, rescue demand, boat capacity, and road closures
            shift operational risk.
          </p>
        </div>

        <div className="status-badge" aria-label="System mode status">
          <span className="status-dot" aria-hidden="true" />
          <span>Simulation Mode • Local Demo</span>
        </div>
      </header>

      <div className="disclaimer-banner" role="note">
        <strong>Demo Notice:</strong> All metrics, risk estimates, and map
        markers on this dashboard are simulated for hackathon demonstration only
        and must not be used for real emergency decisions.
      </div>

      <section className="kpi-grid" aria-label="Key scenario metrics">
        <article className="card kpi-card">
          <p className="kpi-label">Risk Score</p>
          <p className="kpi-value" style={{ color: simulation.riskColor }}>
            {simulation.riskScore}/100
          </p>
          <span className="kpi-sub" style={{ color: simulation.riskColor }}>
            {simulation.riskLevel} RISK
          </span>
        </article>

        <article className="card kpi-card">
          <p className="kpi-label">People Needing Rescue</p>
          <p className="kpi-value">{scenario.peopleNeedingRescue}</p>
          <span className="kpi-sub">Simulated residents at risk</span>
        </article>

        <article className="card kpi-card">
          <p className="kpi-label">Available Rescue Boats</p>
          <p className="kpi-value">{scenario.availableBoats}</p>
          <span className="kpi-sub">
            {scenario.availableBoats === 0
              ? "No boats currently staged"
              : "Staged for deployment"}
          </span>
        </article>

        <article className="card kpi-card">
          <p className="kpi-label">Blocked Roads</p>
          <p className="kpi-value">{scenario.blockedRoads}</p>
          <span className="kpi-sub">Simulated routes affected</span>
        </article>
      </section>

      <section className="panel-grid" aria-label="Scenario controls and risk assessment">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Live Scenario Controls</h2>
              <p className="card-subtitle">
                Adjust sliders to recalculate risk and update map zones.
              </p>
            </div>
            <button
              type="button"
              className="reset-button"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>

          <div className="slider-group">
            {SLIDERS.map((slider) => {
              const currentValue = scenario[slider.key];
              return (
                <div key={slider.id} className="slider-field">
                  <div className="slider-label-row">
                    <label htmlFor={slider.id} className="slider-label">
                      {slider.label}
                    </label>
                    <span className="slider-value">
                      {currentValue}
                      {slider.unit}
                    </span>
                  </div>
                  <input
                    id={slider.id}
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={currentValue}
                    aria-valuetext={`${currentValue}${slider.unit}`}
                    onChange={(e) =>
                      handleSliderChange(slider.key, Number(e.target.value))
                    }
                    className="slider-input"
                  />
                  <div className="slider-bounds" aria-hidden="true">
                    <span>
                      {slider.min}
                      {slider.unit}
                    </span>
                    <span>
                      {slider.max}
                      {slider.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card" aria-live="polite">
          <div className="card-header">
            <div>
              <h2 className="card-title">Simulation-Based Risk Estimate</h2>
              <p className="card-subtitle">
                Deterministic weighted formula (not a trained AI model)
              </p>
            </div>
          </div>

          <div
            className="risk-meter-track"
            role="progressbar"
            aria-label="Simulated risk score"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={simulation.riskScore}
          >
            <div
              className="risk-meter-fill"
              style={{
                width: `${simulation.riskScore}%`,
                backgroundColor: simulation.riskColor,
              }}
            />
          </div>

          <div className="risk-score-row">
            <p className="risk-score-big">{simulation.riskScore}%</p>
            <span
              className="risk-badge"
              style={{ color: simulation.riskColor }}
            >
              {simulation.riskLevel} RISK
            </span>
          </div>

          <p className="formula-note">{simulation.formulaSummary}</p>

          <hr className="card-divider" />

          <h3 className="action-heading">Recommended Action</h3>
          <p className="action-text">{simulation.recommendation}</p>
          <small className="simulation-note">
            Simulated output based on current slider inputs — not for real
            emergency dispatch.
          </small>
        </div>
      </section>

      <section className="card map-section" aria-label="Rescue zone map">
        <div className="card-header">
          <div>
            <h2 className="card-title">Rescue Zone Map</h2>
            <p className="card-subtitle">
              Demo map showing three simulated response zones. Click any marker
              for zone details.
            </p>
          </div>
        </div>

        <MapErrorBoundary>
          <RescueZoneMap zones={simulation.zones} />
        </MapErrorBoundary>
      </section>
    </main>
  );
}
