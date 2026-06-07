import { notFound } from "next/navigation";
import { CanvasPage } from "@/components/CanvasPage";
import { getZoneById, zones } from "@/lib/zones";
import type { ZoneId } from "@/types/atlas";

type ZonePageProps = {
  params: Promise<{
    zoneId: string;
  }>;
};

export function generateStaticParams() {
  return zones.map((zone) => ({ zoneId: zone.id }));
}

export default async function ZonePage({ params }: ZonePageProps) {
  const { zoneId } = await params;
  const zone = getZoneById(zoneId as ZoneId);

  if (!zone) {
    notFound();
  }

  return <CanvasPage zone={zone} />;
}
