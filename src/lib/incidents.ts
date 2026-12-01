import { supabase } from "./supabase";

export type IncidentSeverity = "LOW" | "HIGH" | "CRITICAL";

export interface IncidentInput {
  title: string;
  description?: string;
  severity: IncidentSeverity;
  people_needing_rescue: number;
  latitude?: number | null;
  longitude?: number | null;
}

export async function getIncidents() {
  const { data, error } = await supabase
    .from("incidents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function addIncident(incident: IncidentInput) {
  const { data, error } = await supabase
    .from("incidents")
    .insert(incident)
    .select()
    .single();

  if (error) throw error;
  return data;
}