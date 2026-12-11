import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Result from "./pages/Result";
import Admin from "./pages/Admin";
import AdminDashboard from "./pages/AdminDashboard";
import AuditLogs from "./pages/AuditLogs";
import Pricing from "./pages/Pricing";
import OnboardingPage from "./pages/Onboarding";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import UserProfile from "./pages/UserProfile";
import ServerMonitor from "./pages/ServerMonitor";
import Kanban from "./pages/Kanban";
import Analytics from "./pages/Analytics";
import ContractGenerator from "./pages/ContractGenerator";
import PropertyScannerFlow from "./pages/PropertyScannerFlow";
import OffersHistoryPage from "./pages/OffersHistoryPage";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/auth"} component={Auth} />
      <Route path={"/login"} component={Auth} />
      <Route path={"/signup"} component={Auth} />
      <Route path={"/chat"} component={Chat} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/result"} component={Result} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/admin-dashboard"} component={AdminDashboard} />
      <Route path={"/audit-logs"} component={AuditLogs} />
      <Route path={"/pricing"} component={Pricing} />
      <Route path={"/onboarding"} component={OnboardingPage} />
      <Route path={"/forgot-password"} component={ForgotPassword} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/user-profile"} component={UserProfile} />
      <Route path={"/server-monitor"} component={ServerMonitor} />
      <Route path={"/kanban"} component={Kanban} />
      <Route path={"/analytics"} component={Analytics} />
      <Route path={"/contracts"} component={ContractGenerator} />
      <Route path={"/scanner"} component={PropertyScannerFlow} />
      <Route path={"/offers-history"} component={OffersHistoryPage} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
