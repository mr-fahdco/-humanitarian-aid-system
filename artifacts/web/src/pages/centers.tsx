import { useAppCenters } from "@/hooks/use-api-hooks";
import { MapPin, Plus, Edit, Trash2, Phone, User } from "lucide-react";

export default function Centers() {
  const { list, remove } = useAppCenters();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">مراكز التوزيع</h1>
          <p className="text-muted-foreground mt-1">إدارة نقاط ومراكز توزيع المساعدات</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary/90 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5">
          <Plus className="w-4 h-4" />
          إضافة مركز
        </button>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border font-display">
              <tr>
                <th className="px-6 py-4 font-bold">الاسم والموقع</th>
                <th className="px-6 py-4 font-bold">المسؤول</th>
                <th className="px-6 py-4 font-bold">السعة الاستيعابية</th>
                <th className="px-6 py-4 font-bold">الحالة</th>
                <th className="px-6 py-4 text-end">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">جاري التحميل...</td></tr>
              ) : list.data?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>لا يوجد مراكز مضافة</p>
                  </td>
                </tr>
              ) : (
                list.data?.map(c => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        {c.name}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{c.location || 'بدون عنوان'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-medium">
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                        {c.manager || '-'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 font-mono">
                        <Phone className="w-3.5 h-3.5" />
                        {c.phone || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold">
                      {c.capacity ? `${c.capacity} مستفيد` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${c.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                        {c.isActive ? 'نشط' : 'مغلق'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-end">
                      <div className="flex justify-end gap-2">
                        <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => { if(confirm('حذف المركز؟')) remove.mutate({ id: c.id }) }}
                          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
