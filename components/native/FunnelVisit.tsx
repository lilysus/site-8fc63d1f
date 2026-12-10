"use client";
// The visit step of the tool funnel: one anonymous page_view (entrance marks
// a first visit) when the calculator page opens. Renders nothing.
import { useEffect } from "react";
import { trackPageView } from "../../lib/events";

export default function FunnelVisit() {
  useEffect(() => {
    trackPageView();
  }, []);
  return null;
}
