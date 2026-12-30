import { Outlet } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { useSeo } from "@/lib/seo";

/** Wraps every /admin/* route with auth + toasts. Loaded lazily so public visitors never download it. */
export default function AdminRoot() {
  useSeo({ title: "Admin", noindex: true });
  return (
    <AuthProvider>
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </AuthProvider>
  );
}
