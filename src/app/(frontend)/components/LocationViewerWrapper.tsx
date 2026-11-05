"use client";

import dynamic from "next/dynamic";

const LocationViewer = dynamic(() => import("./LocationViewer"), {
  ssr: false,
  loading: () => (
    <div className="h-330px w-full animate-pulse rounded-xl bg-gray-100" />
  ),
});

export default LocationViewer;
