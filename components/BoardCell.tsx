import Link from "next/link";
import type { Zone } from "@/types/atlas";

type BoardCellProps = {
  zone: Zone;
  index: number;
};

export function BoardCell({ zone, index }: BoardCellProps) {
  const tone = index % 2 === 0 ? "bg-[#f1eee7]" : "bg-[#fbfaf8]";

  return (
    <Link
      href={`/zone/${zone.id}`}
      className={`group flex aspect-square flex-col justify-between border-b border-r border-[#d8d3c9] p-4 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#a79f91] sm:p-5 ${tone}`}
    >
      <span className="text-[11px] uppercase tracking-[0.16em] text-[#8d8981]">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span>
        <span className="block font-serif text-[18px] leading-tight text-[#24221f] sm:text-[20px]">
          {zone.title}
        </span>
        <span className="mt-2 block max-w-[13rem] text-[12px] leading-5 text-[#73706b]">
          {zone.subtitle}
        </span>
      </span>
      <span className="text-[12px] text-[#8d8981] opacity-0 transition group-hover:opacity-100">
        Open
      </span>
    </Link>
  );
}
