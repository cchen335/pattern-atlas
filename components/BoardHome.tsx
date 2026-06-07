import { BoardCell } from "@/components/BoardCell";
import { zones } from "@/lib/zones";

const boardSlots = [
  zones[0],
  null,
  zones[1],
  null,
  zones[2],
  null,
  zones[3],
  null,
  zones[4],
];

export function BoardHome() {
  return (
    <main className="min-h-screen px-5 py-5 text-[#22211f] sm:px-8 sm:py-7">
      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-6xl flex-col">
        <header className="flex items-start justify-between gap-6">
          <div>
            <p className="font-serif text-[18px] leading-none">Pattern Atlas</p>
            <p className="mt-2 max-w-sm text-[12px] leading-5 text-[#73706b]">
              A quiet board for arranging the recurring lines of a life.
            </p>
          </div>
          <p className="hidden text-[11px] uppercase tracking-[0.18em] text-[#8d8981] sm:block">
            Personal board
          </p>
        </header>

        <section className="flex flex-1 items-center py-10">
          <div className="mx-auto grid w-full max-w-[820px] grid-cols-3 border border-[#d8d3c9] bg-[#f6f3ec]">
            {boardSlots.map((zone, index) =>
              zone ? (
                <BoardCell key={zone.id} zone={zone} index={index} />
              ) : (
                <div
                  key={`empty-${index}`}
                  className="aspect-square border-b border-r border-[#d8d3c9] bg-[#fbfaf8]"
                  aria-hidden="true"
                />
              ),
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
