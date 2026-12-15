import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/LocalAuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ModeSelector from "./pages/ModeSelector";
import Index from "./pages/Index";
import Board from "./pages/Board";
import FlowBoard from "./pages/FlowBoard";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import FrontendBuilder from "./pages/FrontendBuilder";

const queryClient = new QueryClient();

// Keyed routes so Board/FlowBoard fully remount when the ?id param changes
function AppRoutes() {
  const location = useLocation();
  const boardKey = new URLSearchParams(location.search).get('id') || location.pathname;

  return (
    <Routes>
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/" element={<ProtectedRoute><ModeSelector /></ProtectedRoute>} />
      <Route path="/builder" element={<ProtectedRoute><Index /></ProtectedRoute>} />
      <Route path="/frontend" element={<ProtectedRoute><FrontendBuilder /></ProtectedRoute>} />
      <Route path="/board" element={<ProtectedRoute><Board key={boardKey} /></ProtectedRoute>} />
      <Route path="/flowboard" element={<ProtectedRoute><FlowBoard key={boardKey} /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
