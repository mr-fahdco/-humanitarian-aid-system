import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Settings, 
  Users, 
  ShieldCheck, 
  Database, 
  UserSquare2, 
  Package, 
  MapPin, 
  Activity, 
  ScanLine, 
  ListOrdered, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Menu,
  X,
  Bell,
  LogOut,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SIDEBAR_NAV = [
  {
    title: "لوحة التحكم",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    title: "التهيئة",
    icon: Settings,
    items: [
      { title: "إدارة المستخدمين", href: "/configuration/users", icon: Users },
      { title: "الأدوار والصلاحيات", href: "/configuration/roles", icon: ShieldCheck },
    ]
  },
  {
    title: "المدخلات",
    icon: Database,
    items: [
      { title: "المستفيدون", href: "/inputs/beneficiaries", icon: UserSquare2 },
      { title: "مواد المساعدة", href: "/inputs/aid-items", icon: Package },
      { title: "مراكز التوزيع", href: "/inputs/centers", icon: MapPin },
    ]
  },
  {
    title: "العمليات",
    icon: Activity,
    items: [
      { title: "مسح البطاقات", href: "/operations/scan", icon: ScanLine },
      { title: "عمليات التوزيع", href: "/operations/distributions", icon: ListOrdered },
    ]
  },
  {
    title: "التقارير",
    icon: BarChart3,
    items: [
      { title: "ملخص التوزيع", href: "/reports/summary", icon: PieChart },
      { title: "الإحصائيات اليومية", href: "/reports/daily", icon: TrendingUp },
    ]
  }
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "التهيئة": true,
    "المدخلات": true,
    "العمليات": true,
    "التقارير": true,
  });

  const toggleGroup = (title: string) => {
    setExpandedGroups(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className="h-16 flex items-center px-6 font-display font-bold text-xl border-b border-sidebar-border gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
          <Package className="w-5 h-5 text-white" />
        </div>
        إغاثة
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2 custom-scrollbar">
        {SIDEBAR_NAV.map((group) => (
          <div key={group.title} className="mb-2">
            {group.items ? (
              <>
                <button
                  onClick={() => toggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors rounded-lg hover:bg-sidebar-accent/50"
                >
                  <div className="flex items-center gap-3">
                    <group.icon className="w-4 h-4" />
                    {group.title}
                  </div>
                  <ChevronDown className={cn("w-4 h-4 transition-transform", expandedGroups[group.title] ? "rotate-180" : "")} />
                </button>
                <AnimatePresence initial={false}>
                  {expandedGroups[group.title] && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-1 pb-2 ps-9 space-y-1">
                        {group.items.map((item) => {
                          const isActive = location === item.href;
                          return (
                            <Link key={item.href} href={item.href}>
                              <div
                                onClick={() => setIsMobileOpen(false)}
                                className={cn(
                                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer",
                                  isActive 
                                    ? "bg-sidebar-primary text-white font-medium shadow-md shadow-black/10" 
                                    : "text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent"
                                )}
                              >
                                <item.icon className={cn("w-4 h-4", isActive ? "text-white" : "text-sidebar-foreground/50")} />
                                {item.title}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link href={group.href!}>
                <div
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer",
                    location === group.href
                      ? "bg-sidebar-primary text-white shadow-md shadow-black/10"
                      : "text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent"
                  )}
                >
                  <group.icon className="w-4 h-4" />
                  {group.title}
                </div>
              </Link>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-white hover:bg-destructive/20 hover:text-red-300 transition-colors cursor-pointer">
          <LogOut className="w-4 h-4" />
          تسجيل الخروج
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex w-full">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 h-screen sticky top-0 shrink-0 shadow-2xl z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 20 }}
              className="fixed top-0 right-0 h-screen w-72 z-50 lg:hidden shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-border sticky top-0 z-10 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-2 -ms-2 rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-bold font-display text-foreground hidden sm:block">
              نظام إدارة المساعدات الإنسانية
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full text-muted-foreground hover:bg-muted relative transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-border mx-1"></div>
            <div className="flex items-center gap-3">
              <div className="text-end hidden sm:block">
                <p className="text-sm font-bold text-foreground">أحمد محمد</p>
                <p className="text-xs text-muted-foreground">مدير النظام</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                أ.م
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
