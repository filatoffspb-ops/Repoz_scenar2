import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import CatalogPage from "./pages/CatalogPage";
import ConstructorPage from "./pages/ConstructorPage";
import ScenarioDetailPage from "./pages/ScenarioDetailPage";
import TaxonomiesPage from "./pages/TaxonomiesPage";
import ChangelogPage from "./pages/ChangelogPage";
import StandardsPage from "./pages/StandardsPage";
import NotFound from "./pages/NotFound";
import AdminPage from "./pages/AdminPage";
import ArchivePage from "./pages/ArchivePage";
import MvpSpecPage from "./pages/MvpSpecPage";
import FeedbackFormPage from "./pages/FeedbackFormPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/constructor" element={<ConstructorPage />} />
          <Route path="/scenario/:id" element={<ScenarioDetailPage />} />
          <Route path="/taxonomies" element={<TaxonomiesPage />} />
          <Route path="/constitution" element={<StandardsPage />} />
          <Route path="/standards" element={<StandardsPage />} />
          <Route path="/forms/:slug" element={<FeedbackFormPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/mvp-spec" element={<MvpSpecPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
