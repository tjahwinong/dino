import { useState } from "react";
import { Layout } from "./components/Layout";
import { FavoritesProvider } from "./lib/favorites";
import { useRoute } from "./lib/router";
import { Credits } from "./pages/Credits";
import { Detail } from "./pages/Detail";
import { Encyclopedia, defaultFilters, type Filters } from "./pages/Encyclopedia";
import { Favorites } from "./pages/Favorites";
import { Home } from "./pages/Home";
import { Quiz } from "./pages/Quiz";
import { Timeline } from "./pages/Timeline";

function Router() {
  const route = useRoute();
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
      page = <Home setFilters={setFilters} />;
  }
  return <Layout route={route} resetFilters={() => setFilters(defaultFilters)}>{page}</Layout>;
}

export default function App() {
  return (
    <FavoritesProvider>
      <Router />
    </FavoritesProvider>
  );
}
