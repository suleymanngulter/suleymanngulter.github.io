import { Outlet, useLocation } from "react-router";
import { Portfolio } from "./home";

/**
 * "/" ve "/en" aynı Portfolio örneğini paylaşır: dil değişince sayfa yeniden
 * kurulmaz, yalnızca metinler değişir (3D sahne ve scroll konumu korunur).
 * Alt route'lar yalnızca kendi dilinin <head> etiketlerini verir.
 */
export default function PortfolioLayout() {
  const { pathname } = useLocation();
  const lang = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "tr";
  return (
    <>
      <Portfolio lang={lang} />
      <Outlet />
    </>
  );
}
