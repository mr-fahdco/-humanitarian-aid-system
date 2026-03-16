import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

// Components
import { AppLayout } from "@/components/layout";

// Pages
import Dashboard from "@/pages/dashboard";
import Beneficiaries from "@/pages/beneficiaries";
import AidItems from "@/pages/aid-items";
import Centers from "@/pages/centers";
import Users from "@/pages/users";
import ScanCard from "@/pages/scan";
import Distributions from "@/pages/distributions";
import Reports from "@/pages/reports";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    }
  }
});

// A dummy component for the roles route since it was in the nav but didn't have specific API endpoints in standard setup
function DummyRoles() {
  return (
    <div className="p-8 text-center bg-card rounded-2xl border border-border">
      <h2 className="text-2xl font-bold font-display mb-2">الأدوار والصلاحيات</h2>
      <p className="text-muted-foreground">هذه الصفحة قيد التطوير. سيتم إضافتها في التحديث القادم.</p>
    </div>
  );
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        
        {/* Configuration */}
        <Route path="/configuration/users" component={Users} />
        <Route path="/configuration/roles" component={DummyRoles} />
        
        {/* Inputs */}
        <Route path="/inputs/beneficiaries" component={Beneficiaries} />
        <Route path="/inputs/aid-items" component={AidItems} />
        <Route path="/inputs/centers" component={Centers} />
        
        {/* Operations */}
        <Route path="/operations/scan" component={ScanCard} />
        <Route path="/operations/distributions" component={Distributions} />
        
        {/* Reports */}
        <Route path="/reports/summary" component={Reports} />
        <Route path="/reports/daily" component={Reports} />
        
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  // Ensure RTL on mount
  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
