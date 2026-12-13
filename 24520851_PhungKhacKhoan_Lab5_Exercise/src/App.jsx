import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import Layout from "./components/Layout.jsx";
import Skeleton from "./components/Skeleton.jsx";
import Home from "./pages/Home.jsx";

const EvidencePage = lazy(() => import("./pages/EvidencePage.jsx"));

const page = (Component) => <Suspense fallback={<Skeleton lines={6} minHeight={480} />}><Component /></Suspense>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="evidence" element={page(EvidencePage)} />
        <Route path="*" element={<h1>404 — Không tìm thấy trang</h1>} />
      </Route>
    </Routes>
  );
}
