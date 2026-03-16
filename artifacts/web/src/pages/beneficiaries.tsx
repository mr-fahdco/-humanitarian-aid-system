import { useState, useRef } from "react";
import { useAppBeneficiaries } from "@/hooks/use-api-hooks";
import { Search, Plus, Upload, MoreHorizontal, Edit, Trash2, FileSpreadsheet, X, Check } from "lucide-react";
import { formatDate } from "@/lib/utils";
import * as XLSX from "xlsx";

export default function Beneficiaries() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { list, remove, importData } = useAppBeneficiaries({ page, limit: 10, search });
  
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<any[] | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      // Transform keys to match schema
      const mapped = data.map((row: any) => ({
        nationalId: String(row['رقم الهوية'] || row['NationalId'] || row.nationalId || ''),
        name: String(row['الاسم'] || row['Name'] || row.name || ''),
        phone: String(row['رقم الهاتف'] || row['Phone'] || row.phone || ''),
        address: String(row['العنوان'] || row['Address'] || row.address || ''),
        familySize: parseInt(row['حجم الأسرة'] || row['FamilySize'] || row.familySize || '1'),
        cardNumber: String(row['رقم البطاقة'] || row['CardNumber'] || row.cardNumber || ''),
        status: 'active'
      })).filter(row => row.nationalId && row.name);

      setImportPreview(mapped);
    };
    reader.readAsBinaryString(file);
  };

  const confirmImport = () => {
    if (!importPreview) return;
    importData.mutate(
      { data: { records: importPreview as any } },
      {
        onSuccess: () => {
          setIsImportModalOpen(false);
          setImportPreview(null);
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">إدارة المستفيدين</h1>
          <p className="text-muted-foreground mt-1">عرض وإضافة واستيراد بيانات المستفيدين</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={() => setIsImportModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary/10 text-secondary-foreground hover:bg-secondary/20 rounded-xl font-medium transition-colors border border-secondary/20"
          >
            <Upload className="w-4 h-4 text-secondary" />
            استيراد Excel
          </button>
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary/90 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5">
            <Plus className="w-4 h-4" />
            إضافة مستفيد
          </button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border bg-muted/10 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="البحث بالاسم، رقم الهوية، أو رقم البطاقة..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
            />
          </div>
          <div className="text-sm text-muted-foreground font-medium">
            إجمالي السجلات: <span className="text-foreground">{list.data?.total || 0}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border font-display">
              <tr>
                <th className="px-6 py-4 font-bold">الاسم / رقم الهوية</th>
                <th className="px-6 py-4 font-bold">رقم البطاقة</th>
                <th className="px-6 py-4 font-bold">حجم الأسرة</th>
                <th className="px-6 py-4 font-bold">المركز</th>
                <th className="px-6 py-4 font-bold">الحالة</th>
                <th className="px-6 py-4 font-bold">تاريخ التسجيل</th>
                <th className="px-6 py-4 text-end">إجراءات</th>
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
                    <UserSquare2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>لا يوجد مستفيدين لعرضهم</p>
                  </td>
                </tr>
              ) : (
                list.data?.data.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground">{b.name}</div>
                      <div className="text-xs text-muted-foreground">{b.nationalId}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{b.cardNumber || '-'}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary font-bold text-xs">
                        {b.familySize}
                      </span>
                    </td>
                    <td className="px-6 py-4">{b.centerName || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-bold",
                        b.status === 'active' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      )}>
                        {b.status === 'active' ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{formatDate(b.createdAt)}</td>
                    <td className="px-6 py-4 text-end">
                      <div className="flex justify-end gap-2">
                        <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm('هل أنت متأكد من حذف هذا المستفيد؟')) {
                              remove.mutate({ id: b.id });
                            }
                          }}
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
        
        {/* Pagination placeholder */}
        <div className="p-4 border-t border-border flex justify-between items-center bg-muted/10">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="px-3 py-1.5 text-sm bg-white border border-border rounded-lg shadow-sm disabled:opacity-50"
          >
            السابق
          </button>
          <span className="text-sm text-muted-foreground">صفحة {list.data?.page || 1}</span>
          <button 
            disabled={!list.data || list.data.data.length < list.data.limit}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1.5 text-sm bg-white border border-border rounded-lg shadow-sm disabled:opacity-50"
          >
            التالي
          </button>
        </div>
      </div>

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-border">
              <h3 className="font-display font-bold text-xl flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-secondary" />
                استيراد المستفيدين من Excel
              </h3>
              <button 
                onClick={() => { setIsImportModalOpen(false); setImportPreview(null); }}
                className="p-2 text-muted-foreground hover:bg-muted rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {!importPreview ? (
                <div 
                  className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    accept=".xlsx, .xls, .csv" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h4 className="font-bold text-lg mb-2">اضغط لاختيار ملف</h4>
                  <p className="text-sm text-muted-foreground">صيغ الملفات المدعومة: XLSX, XLS, CSV</p>
                  <p className="text-xs text-muted-foreground mt-4 font-mono">
                    الأعمدة المطلوبة: رقم الهوية, الاسم, رقم الهاتف, العنوان, حجم الأسرة, رقم البطاقة
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl flex items-start gap-3 border border-emerald-200">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-bold">تم قراءة الملف بنجاح</h4>
                      <p className="text-sm opacity-90">تم العثور على {importPreview.length} سجل صالح للاستيراد.</p>
                    </div>
                  </div>
                  
                  <div className="border border-border rounded-xl overflow-hidden">
                    <div className="bg-muted/30 px-4 py-2 border-b border-border font-medium text-sm">
                      معاينة البيانات (أول 3 سجلات)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-start">
                        <thead className="text-xs text-muted-foreground uppercase bg-white border-b border-border">
                          <tr>
                            <th className="px-4 py-2 font-bold">رقم الهوية</th>
                            <th className="px-4 py-2 font-bold">الاسم</th>
                            <th className="px-4 py-2 font-bold">حجم الأسرة</th>
                            <th className="px-4 py-2 font-bold">رقم البطاقة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {importPreview.slice(0, 3).map((row, i) => (
                            <tr key={i} className="bg-white">
                              <td className="px-4 py-2 font-mono text-xs">{row.nationalId}</td>
                              <td className="px-4 py-2">{row.name}</td>
                              <td className="px-4 py-2">{row.familySize}</td>
                              <td className="px-4 py-2 font-mono text-xs">{row.cardNumber || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-border bg-muted/10 flex justify-end gap-3">
              <button 
                onClick={() => { setIsImportModalOpen(false); setImportPreview(null); }}
                className="px-5 py-2.5 text-sm font-bold text-muted-foreground hover:bg-black/5 rounded-xl transition-colors"
              >
                إلغاء
              </button>
              <button 
                disabled={!importPreview || importData.isPending}
                onClick={confirmImport}
                className="px-5 py-2.5 text-sm font-bold bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {importData.isPending ? "جاري الاستيراد..." : (
                  <>
                    <Check className="w-4 h-4" />
                    تأكيد الاستيراد
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
