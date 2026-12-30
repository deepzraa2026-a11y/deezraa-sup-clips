import { Route, Routes } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import Home from "@/views/Home";
import Browse from "@/views/Browse";
import PackDetails from "@/views/PackDetails";
import About from "@/views/About";
import Admin from "@/views/Admin";
import NotFound from "@/views/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="browse" element={<Browse />} />
        <Route path="scene-packs" element={<Browse />} />
        <Route path="scene-packs/:slug" element={<PackDetails />} />
        <Route path="about" element={<About />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
