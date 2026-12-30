"use client";

import dynamic from "next/dynamic";

// Mount the very same SPA used by Vite, client-side only.
const SpaRoot = dynamic(() => import("@/SpaRoot"), { ssr: false });

export default function PreviewHost() {
  return <SpaRoot />;
}
