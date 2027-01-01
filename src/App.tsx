import { lazy, Suspense, useState } from "react";
import { Layout } from "./components/Layout";
import { Seo } from "./components/Seo";
import { FavoritesProvider } from "./lib/favorites";
import { defaultFilters, type Filters } from "./lib/filters";
import { metaUntukRute } from "./lib/meta";
import { useRoute } from "./lib/router";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

const Encyclopedia = lazy(() => import("./pages/Encyclopedia").then((m) => ({ default: m.Encyclopedia })));
const Detail = lazy(() => import("./pages/Detail").then((m) => ({ default: m.Detail })));
const Timeline = lazy(() => import("./pages/Timeline").then((m) => ({ default: m.Timeline })));
const Quiz = lazy(() => import("./pages/Quiz").then((m) => ({ default: m.Quiz })));
const Favorites = lazy(() => import("./pages/Favorites").then((m) => ({ default: m.Favorites })));
const Credits = lazy(() => import("./pages/Credits").then((m) => ({ default: m.Credits })));

function Router() {
  const route = useRoute();
  const meta = metaUntukRute(route);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  let page;
  switch (route[0]) {
    case undefined:
      page = <Home setFilters={setFilters} />;
      break;
    case "ensiklopedia":
      page = <Encyclopedia filters={filters} setFilters={setFilters} />;
      break;
    case "dino":
      page = <Detail key={route[1]} id={route[1] ?? ""} />;
      break;
    case "garis-waktu":
      page = <Timeline setFilters={setFilters} />;
      break;
    case "kuis":
      page = <Quiz />;
      break;
    case "favorit":
      page = <Favorites />;
      break;
    case "kredit":
      page = <Credits />;
      break;
    default:
      page = <NotFound />;
  }
  return (
    <Layout route={route} resetFilters={() => setFilters(defaultFilters)}>
      <Seo meta={meta} />
      <Suspense fallback={<p role="status" className="mx-auto max-w-xl px-4 py-16 text-center font-bold text-earth-700">Memuat…</p>}>{page}</Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <FavoritesProvider>
      <Router />
    </FavoritesProvider>
  );
}
