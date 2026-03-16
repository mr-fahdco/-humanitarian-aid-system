import { useState } from "react";
import { useAppDistributions } from "@/hooks/use-api-hooks";
import { ListOrdered, Search, Calendar, Filter } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export default function Distributions() {
  const [page, setPage] = useState(1);
  const { list } = useAppDistributions({ page, limit: 20 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">سجل التوزيعات</h1>
          <p className="text-muted-foreground mt-1">سجل بجميع عمليات صرف المساعدات التي تمت</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-border bg-card hover:bg-muted rounded-xl font-medium transition-colors">
            <Filter className="w-4 h-4" />
            تصفية
          </button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border font-display">
              <tr>
                <th className="px-6 py-4 font-bold">رقم العملية</th>
                <th className="px-6 py-4 font-bold">المستفيد</th>
                <th className="px-6 py-4 font-bold">رقم الهوية</th>
                <th className="px-6 py-4 font-bold">المادة</th>
                <th className="px-6 py-4 font-bold">الكمية</th>
                <th className="px-6 py-4 font-bold">المركز</th>
                <th className="px-6 py-4 font-bold">التاريخ والوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">جاري التحميل...</td>
                </tr>
              ) : list.data?.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    <ListOrdered className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>لا يوجد عمليات توزيع مسجلة</p>
                  </td>
                </tr>
              ) : (
                list.data?.data.map((d) => (
                  <tr key={d.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground">#{d.id}</td>
                    <td className="px-6 py-4 font-bold text-foreground">{d.beneficiaryName}</td>
                    <td className="px-6 py-4 font-mono text-xs">{d.beneficiaryNationalId}</td>
                    <td className="px-6 py-4">
                      <span className="bg-secondary/10 text-secondary-foreground px-2.5 py-1 rounded-md text-xs font-bold border border-secondary/20">
                        {d.aidItemName || 'مساعدة عامة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold">{d.quantity}</td>
                    <td className="px-6 py-4 text-muted-foreground">{d.centerName || '-'}</td>
                    <td className="px-6 py-4 text-muted-foreground whitespace-nowrap text-xs">
                      {formatDateTime(d.distributedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-border flex justify-between items-center bg-muted/10">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="px-3 py-1.5 text-sm bg-white border border-border rounded-lg shadow-sm disabled:opacity-50 hover:bg-muted transition-colors"
          >
            السابق
          </button>
          <span className="text-sm text-muted-foreground font-medium">صفحة {list.data?.page || 1} من {Math.ceil((list.data?.total || 1) / (list.data?.limit || 20))}</span>
          <button 
            disabled={!list.data || list.data.data.length < list.data.limit}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1.5 text-sm bg-white border border-border rounded-lg shadow-sm disabled:opacity-50 hover:bg-muted transition-colors"
          >
            التالي
          </button>
        </div>
      </div>
    </div>
  );
}
