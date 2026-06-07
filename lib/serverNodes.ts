import { createClient } from "@supabase/supabase-js";
import type { ZoneId } from "@/types/atlas";
import type { CanvasNode, CanvasNodeRow } from "@/types/node";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const serverSupabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export async function getServerNodes(
  zoneId: ZoneId,
  fallbackNodes: CanvasNode[] = [],
) {
  if (!serverSupabase) {
    return fallbackNodes;
  }

  const { data, error } = await serverSupabase
    .from("canvas_nodes")
    .select("*")
    .eq("zone_id", zoneId)
    .order("created_at", { ascending: true });

  if (error) {
    console.warn("Using request node snapshot after Supabase read failed.", error);
    return fallbackNodes;
  }

  return (data ?? []).map(rowToNode);
}

function rowToNode(row: CanvasNodeRow): CanvasNode {
  return {
    id: row.id,
    zoneId: row.zone_id as ZoneId,
    type: row.type,
    content: row.content,
    x: row.position_x,
    y: row.position_y,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
