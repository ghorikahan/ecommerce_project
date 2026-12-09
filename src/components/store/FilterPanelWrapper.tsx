"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

interface FilterPanelWrapperProps {
  title?: string;
  children: React.ReactNode;
}

/**
 * Client wrapper around server-rendered sidebar filter content (satisfies Topic 05 children pattern).
 */
export function FilterPanelWrapper({
  title = "Filter Products",
  children,
}: FilterPanelWrapperProps) {
  const [openMobile, setOpenMobile] = useState(false);

  return (
    <div className="rounded-2xl border border-border-warm bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => setOpenMobile((prev) => !prev)}
        className="flex w-full items-center justify-between text-left font-semibold text-ink lg:cursor-default"
        aria-expanded={openMobile}
      >
        <span className="flex items-center gap-2 text-sm">
          <SlidersHorizontal className="h-4 w-4 text-brand" />
          {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-ink-muted transition-transform lg:hidden ${
            openMobile ? "rotate-180" : ""
          }`}
        />
      </button>

      <div className={`${openMobile ? "mt-4 block" : "hidden"} lg:mt-4 lg:block`}>
        {children}
      </div>
    </div>
  );
}
