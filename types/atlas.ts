export type ZoneId = "tennis" | "startup" | "ai-native" | "build" | "influence";

export type Zone = {
  id: ZoneId;
  title: string;
  subtitle: string;
};

export type CardType = "text" | "image" | "video" | "link" | "person";

export type AtlasCard = {
  id: string;
  zoneId: ZoneId;
  type: CardType;
  content: string;
  x: number;
  y: number;
  createdAt: string;
  updatedAt: string;
};
