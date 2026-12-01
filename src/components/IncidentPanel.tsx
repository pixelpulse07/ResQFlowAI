import { useEffect, useState, type FormEvent } from "react";
import {
  addIncident,
  getIncidents,
  type IncidentInput,
} from "../lib/incidents";

type Incident = Awaited<ReturnType<typeof getIncidents>>[number];

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string") {
      return message;
    }
  }

  try {
    return JSON.stringify(error) || "Unknown error";
  } catch {
    return "Unknown error";
  }
}

export function IncidentPanel() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] =
    useState<IncidentInput["severity"]>("HIGH");
  const [people, setPeople] = useState(1);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadIncidents() {
    try {
      const data = await getIncidents();
      setIncidents(data);
    } catch (error) {
      console.error("Supabase incident load error:", error);
      setMessage(`Could not load incidents: ${getErrorMessage(error)}`);
    }
  }

  useEffect(() => {
    void loadIncidents();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await addIncident({
        title: title.trim(),
        description: description.trim() || undefined,
        severity,
        people_needing_rescue: people,
        latitude: latitude.trim() === "" ? null : Number(latitude),
        longitude: longitude.trim() === "" ? null : Number(longitude),
      });

      setTitle("");
      setDescription("");
      setPeople(1);
      setLatitude("");
      setLongitude("");
      setMessage("Incident saved to Supabase.");

      await loadIncidents();
    } catch (error) {
      console.error("Supabase incident save error:", error);
      setMessage(`Could not save incident: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-label="Incident reporting">
      <div className="card-header">
        <div>
          <h2 className="card-title">Incident Reports</h2>
          <p className="card-subtitle">
            Submit demo incidents and save them to Supabase.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <p>
          <label>
            Incident title
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Flooding near Zone A"
            />
          </label>
        </p>

        <p>
          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief incident details"
            />
          </label>
        </p>

        <p>
          <label>
            Severity
            <select
              value={severity}
              onChange={(event) =>
                setSeverity(event.target.value as IncidentInput["severity"])
              }
            >
              <option value="LOW">Low</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </label>
        </p>

        <p>
          <label>
            People needing rescue
            <input
              type="number"
              min="0"
              required
              value={people}
              onChange={(event) => setPeople(Number(event.target.value))}
            />
          </label>
        </p>

        <p>
          <label>
            Latitude (optional)
            <input
              type="number"
              step="any"
              min="-90"
              max="90"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
              placeholder="e.g. 13.0827"
            />
          </label>
        </p>

        <p>
          <label>
            Longitude (optional)
            <input
              type="number"
              step="any"
              min="-180"
              max="180"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
              placeholder="e.g. 80.2707"
            />
          </label>
        </p>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Report Incident"}
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      <h3>Saved incidents ({incidents.length})</h3>

      {incidents.length === 0 ? (
        <p>No incidents loaded yet.</p>
      ) : (
        <ul>
          {incidents.map((incident) => (
            <li key={incident.id}>
              <strong>{incident.title}</strong> — {incident.severity}
              {" · "}
              {incident.people_needing_rescue} people

              {incident.latitude != null &&
                incident.longitude != null && (
                  <p>
                    Coordinates: {incident.latitude}, {incident.longitude}
                  </p>
                )}

              {incident.description && <p>{incident.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}