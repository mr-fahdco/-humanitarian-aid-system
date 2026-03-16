import { useAppUsers } from "@/hooks/use-api-hooks";
import { Users as UsersIcon, Plus, Edit, Trash2, Shield } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function Users() {
  const { list, remove } = useAppUsers();

  const roleColors: Record<string, string> = {
    'admin': 'bg-purple-100 text-purple-700 border-purple-200',
    'manager': 'bg-blue-100 text-blue-700 border-blue-200',
    'operator': 'bg-amber-100 text-amber-700 border-amber-200',
  };

  const roleNames: Record<string, string> = {
    'admin': 'مدير نظام',
    'manager': 'مشرف مركز',
    'operator': 'موزع / مدخل بيانات',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">المستخدمون</h1>
          <p className="text-muted-foreground mt-1">إدارة حسابات وصلاحيات مستخدمي النظام</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary/90 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5">
          <Plus className="w-4 h-4" />
          مستخدم جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.isLoading ? (
          <div className="col-span-full p-8 text-center text-muted-foreground">جاري التحميل...</div>
        ) : (
          list.data?.map(u => (
            <div key={u.id} className="bg-card rounded-2xl border border-border shadow-sm p-6 relative overflow-hidden">
              {/* Decorative background element based on active state */}
              <div className={`absolute top-0 right-0 w-2 h-full ${u.isActive ? 'bg-emerald-500' : 'bg-muted'}`}></div>
              
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-xl font-bold text-muted-foreground shrink-0 uppercase">
                  {u.username.substring(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate">{u.fullName}</h3>
                  <p className="text-sm text-muted-foreground font-mono truncate">{u.username}</p>
                  
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-xs font-bold border flex items-center gap-1 ${roleColors[u.role] || 'bg-gray-100 text-gray-700'}`}>
                      <Shield className="w-3 h-3" />
                      {roleNames[u.role] || u.role}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-xs font-bold border ${u.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                      {u.isActive ? 'نشط' : 'موقوف'}
                    </span>
                  </div>

                  {u.centerName && (
                    <p className="text-xs text-muted-foreground mt-3 bg-muted/50 p-2 rounded-lg border border-border/50">
                      المركز: <span className="font-semibold text-foreground">{u.centerName}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex justify-between items-center">
                <span className="text-xs text-muted-foreground">انضم في {formatDate(u.createdAt)}</span>
                <div className="flex gap-1">
                  <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => { if(confirm('تأكيد الحذف؟')) remove.mutate({ id: u.id }) }}
                    className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
