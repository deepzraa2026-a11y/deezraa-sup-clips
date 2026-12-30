import { lazy, Suspense } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { FullPageSpinner } from "@/components/ui/States";
import Home from "@/views/Home";
import Browse from "@/views/Browse";
import PackDetails from "@/views/PackDetails";
import About from "@/views/About";
import NotFound from "@/views/NotFound";

// The admin panel is code-split: public visitors never download it.
const AdminRoot = lazy(() => import("@/views/admin/AdminRoot"));
const RequireAdmin = lazy(() => import("@/views/admin/RequireAdmin"));
const AdminLayout = lazy(() => import("@/views/admin/AdminLayout"));
const Login = lazy(() => import("@/views/admin/Login"));
const Dashboard = lazy(() => import("@/views/admin/Dashboard"));
const PackList = lazy(() => import("@/views/admin/PackList"));
const PackForm = lazy(() => import("@/views/admin/PackForm"));
const Categories = lazy(() => import("@/views/admin/Categories"));

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050506]"><FullPageSpinner /></div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="browse" element={<Browse />} />
          <Route path="scene-packs" element={<Browse />} />
          <Route path="scene-packs/:slug" element={<PackDetails />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin" element={<AdminRoot />}>
          <Route path="login" element={<Login />} />
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="packs" element={<PackList />} />
              <Route path="packs/new" element={<PackForm />} />
              <Route path="packs/:id/edit" element={<PackForm />} />
              <Route path="categories" element={<Categories />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
