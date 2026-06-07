import type { Zone, ZoneId } from "@/types/atlas";

export const zones: Zone[] = [
  {
    id: "tennis",
    title: "Tennis",
    subtitle: "Rhythm, footwork, match notes",
  },
  {
    id: "startup",
    title: "Startup",
    subtitle: "Markets, bets, operating loops",
  },
  {
    id: "ai-native",
    title: "AI Native",
    subtitle: "Interfaces, agents, new defaults",
  },
  {
    id: "build",
    title: "Build",
    subtitle: "Projects, systems, craft",
  },
  {
    id: "influence",
    title: "Influence",
    subtitle: "People, taste, distribution",
  },
];

export function getZoneById(zoneId: ZoneId) {
  return zones.find((zone) => zone.id === zoneId);
}
