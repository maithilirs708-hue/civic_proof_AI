import React from "react";
import { FoundationPlaceholder } from "@/components/layout/FoundationPlaceholder";

export default function CitizenReportFoundationPage() {
  return (
    <FoundationPlaceholder
      title="Report a Civic Problem"
      description="Structured complaint intake grounded in Moodabidri wards, historical locality references, and jurisdiction verification."
      phaseLabel="Scheduled for Phase 4"
      plannedItems={[
        "Title, description, and 8 configurable civic service categories",
        "Photograph upload with local image preview and validation",
        "Ward 1–23 selector, historical locality picker, and interactive Leaflet/OSM map pin",
        "Automatic 'Jurisdiction verification required.' warning when outside verified TMC references",
      ]}
    />
  );
}
