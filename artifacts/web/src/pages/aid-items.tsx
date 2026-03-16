import { useAppAidItems } from "@/hooks/use-api-hooks";
import { Package, Plus, Edit, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AidItems() {
  const { list, remove } = useAppAidItems();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">مواد المساعدة</h1>
          <p className="text-muted-foreground mt-1">إدارة أنواع المواد الغذائية والإغاثية</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary/90 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5">
          <Plus className="w-4 h-4" />
          إضافة مادة
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-48 bg-card rounded-2xl border border-border animate-pulse"></div>
          ))
        ) : list.data?.length === 0 ? (
           <div className="col-span-full py-12 text-center text-muted-foreground bg-card rounded-2xl border border-border">
             <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
             <p>لا توجد مواد مساعدة مضافة</p>
           </div>
        ) : (
          list.data?.map(item => (
            <div key={item.id} className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-6 h-6" />
                </div>
                <div className="flex gap-1">
                  <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => {
                      if(confirm('تأكيد الحذف؟')) remove.mutate({ id: item.id });
                    }}
                    className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="font-bold font-display text-xl mb-1">{item.name}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{item.description || 'لا يوجد وصف'}</p>
              </div>

              <div className="pt-4 border-t border-border mt-auto flex justify-between items-center text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs mb-0.5">الحصة للأسرة</span>
                  <span className="font-bold bg-muted px-2 py-0.5 rounded-md">{item.quantityPerFamily} {item.unit || 'وحدة'}</span>
                </div>
                <div className="text-end">
                  <span className="text-muted-foreground block text-xs mb-0.5">التصنيف</span>
                  <span className="font-medium">{item.category || '-'}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
