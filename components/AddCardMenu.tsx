"use client";

import { useRef, useState } from "react";
import type { CardType } from "@/types/atlas";

type AddCardMenuProps = {
  onAddTextCard: () => void;
  onAddImageCard: (file: File) => void;
  onAddLinkCard: () => void;
  onAddPersonCard: () => void;
};

const menuItems: Array<{
  type: Exclude<CardType, "video">;
  label: string;
}> = [
  { type: "text", label: "Text" },
  { type: "image", label: "Image" },
  { type: "link", label: "Link" },
  { type: "person", label: "Person" },
];

export function AddCardMenu({
  onAddTextCard,
  onAddImageCard,
  onAddLinkCard,
  onAddPersonCard,
}: AddCardMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleAdd(type: Exclude<CardType, "video">) {
    if (type === "image") {
      fileInputRef.current?.click();
      return;
    }

    if (type === "text") {
      onAddTextCard();
    }

    if (type === "link") {
      onAddLinkCard();
    }

    if (type === "person") {
      onAddPersonCard();
    }

    setIsOpen(false);
  }

  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="h-8 rounded-sm border border-[#d7d0c3] bg-[#fbfaf8] px-3 text-[12px] text-[#26231f] shadow-sm transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#b8ad9a]"
      >
        Add card
      </button>
      {isOpen && (
        <div className="absolute right-0 top-10 z-40 w-40 rounded-sm border border-[#d8d1c4] bg-[#fffdfa] py-1 shadow-[0_14px_38px_rgba(47,42,34,0.12)]">
          {menuItems.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handleAdd(item.type)}
              className="block w-full px-3 py-2 text-left text-[12px] text-[#292621] transition hover:bg-[#f3efe7] focus:bg-[#f3efe7] focus:outline-none"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) {
            onAddImageCard(file);
            setIsOpen(false);
          }

          event.target.value = "";
        }}
      />
    </div>
  );
}
