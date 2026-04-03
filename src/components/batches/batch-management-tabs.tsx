"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils/cn";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "teachers", label: "Teachers" },
  { id: "students", label: "Students" },
] as const;

export function BatchManagementTabs({ baseHref }: { baseHref: string }) {
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const updateActiveSection = () => {
      const hash = window.location.hash.replace("#", "");
      setActiveSection(hash || "overview");
    };

    updateActiveSection();
    window.addEventListener("hashchange", updateActiveSection);

    return () => {
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, []);

  return (
    <div className="surface-card rounded-[28px] border border-white/60 px-3 py-3">
      <nav className="flex flex-wrap gap-2">
        {sections.map((section) => (
          <a
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition",
              activeSection === section.id ? "bg-ink-900 text-white" : "text-ink-500 hover:bg-white hover:text-ink-900",
            )}
            href={`${baseHref}#${section.id}`}
            key={section.id}
          >
            {section.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
