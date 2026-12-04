import React from "react";
import Link from "next/link";
import { MOODABIDRI_MUNICIPALITY } from "@/data/moodabidri";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-slate-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-heading text-sm font-semibold text-charcoal">
            CivicProof AI — {MOODABIDRI_MUNICIPALITY.urbanLocalBody} Demonstration
          </p>
          <p className="mt-1">
            {MOODABIDRI_MUNICIPALITY.taluk} Taluk,{" "}
            {MOODABIDRI_MUNICIPALITY.district} District,{" "}
            {MOODABIDRI_MUNICIPALITY.state}, {MOODABIDRI_MUNICIPALITY.country}.
            Independent civic technology prototype; not an official municipal
            portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/local-context"
            className="font-medium text-forest underline-offset-4 hover:underline"
          >
            Moodabidri sources & verification status
          </Link>
          <Link
            href="/pulse"
            className="font-medium text-forest underline-offset-4 hover:underline"
          >
            CivicPulse (Synthetic demo)
          </Link>
        </div>
      </div>
    </footer>
  );
}
