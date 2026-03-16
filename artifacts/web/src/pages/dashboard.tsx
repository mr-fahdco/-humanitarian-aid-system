import { useAppReports } from "@/hooks/use-api-hooks";
import { Users, PackageOpen, MapPin, CheckCircle2, TrendingUp, AlertCircle, BarChart3, PieChart } from "lucide-react";
import { cn } from "@/lib/utils";

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendLabel, 
  colorClass 
}: { 
  title: string; 
  value: string | number; 
  icon: any; 
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  colorClass: string;
}) {
  return (
    <div className="bg-card rounded-2xl p-6 border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-3xl font-display font-bold text-foreground group-hover:text-primary transition-colors">{value}</h3>
          
          {trend && (
            <div className="flex items-center gap-1.5 mt-3">
              <div className={cn(
                "flex items-center justify-center px-1.5 py-0.5 rounded-md text-xs font-bold",
                trend === "up" ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
              )}>
                {trend === "up" ? <TrendingUp className="w-3 h-3 me-1" /> : <TrendingUp className="w-3 h-3 me-1 rotate-180" />}
                {trend === "up" ? "+12%" : "-2%"}
              </div>
              <span className="text-xs text-muted-foreground">{trendLabel}</span>
            </div>
          )}
        </div>
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shadow-sm", colorClass)}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { summary } = useAppReports();
  const { data, isLoading, error } = summary;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded-md animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-muted rounded-2xl animate-pulse"></div>)}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-destructive/5 rounded-2xl border border-destructive/20 text-destructive">
        <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-80" />
        <h3 className="font-bold text-lg mb-1">خطأ في تحميل البيانات</h3>
        <p className="text-sm opacity-80">يرجى المحاولة مرة أخرى لاحقاً</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">نظرة عامة</h1>
          <p className="text-muted-foreground mt-1">ملخص سريع لعمليات التوزيع والمستفيدين</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="إجمالي المستفيدين" 
          value={data.totalBeneficiaries} 
          icon={Users}
          trend="up"
          trendLabel="مقارنة بالشهر الماضي"
          colorClass="bg-blue-500/10 text-blue-600 border border-blue-500/20"
        />
        <StatCard 
          title="إجمالي التوزيعات" 
          value={data.totalDistributions} 
          icon={PackageOpen}
          trend="up"
          trendLabel="مقارنة بالشهر الماضي"
          colorClass="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
        />
        <StatCard 
          title="توزيعات اليوم" 
          value={data.distributionsToday} 
          icon={CheckCircle2}
          colorClass="bg-amber-500/10 text-amber-600 border border-amber-500/20"
        />
        <StatCard 
          title="مراكز التوزيع النشطة" 
          value={data.activeCenters} 
          icon={MapPin}
          colorClass="bg-purple-500/10 text-purple-600 border border-purple-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h3 className="font-bold font-display text-lg mb-4">نشاط التوزيع الأخير</h3>
          <div className="h-64 flex items-center justify-center bg-muted/30 rounded-xl border border-dashed border-border">
            <p className="text-muted-foreground text-sm flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              الرسم البياني سيكون متاحاً قريباً
            </p>
          </div>
        </div>
        
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
          <h3 className="font-bold font-display text-lg mb-4">التوزيع حسب المركز</h3>
          <div className="h-64 flex items-center justify-center bg-muted/30 rounded-xl border border-dashed border-border">
             <p className="text-muted-foreground text-sm flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              الرسم البياني سيكون متاحاً قريباً
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
