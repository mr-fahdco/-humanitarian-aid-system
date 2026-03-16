import { useState, useRef, useEffect } from "react";
import { useAppDistributions, useAppCenters, useAppAidItems } from "@/hooks/use-api-hooks";
import { ScanLine, CheckCircle2, XCircle, Search, User, MapPin, Package, AlertTriangle } from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";

export default function ScanCard() {
  const [cardNumber, setCardNumber] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { scan, create } = useAppDistributions();
  const { list: centersList } = useAppCenters();
  const { list: itemsList } = useAppAidItems();
  
  const [selectedCenter, setSelectedCenter] = useState<number | "">("");
  const [selectedItem, setSelectedItem] = useState<number | "">("");

  // Auto focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleScan = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!cardNumber.trim()) return;
    
    scan.mutate({ 
      data: { 
        cardNumber: cardNumber.trim(),
        centerId: selectedCenter ? Number(selectedCenter) : undefined,
        aidItemId: selectedItem ? Number(selectedItem) : undefined,
      } 
    });
  };

  const handleRecordDistribution = () => {
    if (!scan.data?.beneficiary) return;
    
    create.mutate({
      data: {
        beneficiaryId: scan.data.beneficiary.id,
        centerId: selectedCenter ? Number(selectedCenter) : undefined,
        aidItemId: selectedItem ? Number(selectedItem) : undefined,
        quantity: 1, // Default quantity, could be mapped to family size based on rules
      }
    }, {
      onSuccess: () => {
        setCardNumber("");
        scan.reset();
        inputRef.current?.focus();
      }
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">مسح البطاقات</h1>
        <p className="text-muted-foreground mt-1">التحقق من المستفيدين وتسجيل استلام المساعدات</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl border border-border shadow-md p-6 h-fit">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <ScanLine className="w-5 h-5" />
            </div>
            <h2 className="font-bold font-display text-lg">الماسح الضوئي</h2>
          </div>

          <form onSubmit={handleScan} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">مركز التوزيع (اختياري)</label>
                <select 
                  value={selectedCenter}
                  onChange={(e) => setSelectedCenter(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                >
                  <option value="">-- اختر المركز --</option>
                  {centersList.data?.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">المادة الموزعة (اختياري)</label>
                <select 
                  value={selectedItem}
                  onChange={(e) => setSelectedItem(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                >
                  <option value="">-- اختر المادة --</option>
                  {itemsList.data?.map(i => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-muted-foreground">رقم البطاقة أو الهوية</label>
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="مرر الباركود أو أدخل الرقم..."
                  className="w-full px-4 py-4 rounded-xl border-2 border-primary/30 bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none text-xl font-mono text-center shadow-inner transition-all"
                  dir="ltr"
                  autoFocus
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={!cardNumber || scan.isPending}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none"
            >
              {scan.isPending ? "جاري التحقق..." : "تحقق"}
            </button>
          </form>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-md p-6 flex flex-col">
          <h2 className="font-bold font-display text-lg mb-6 flex items-center gap-2">
            <Search className="w-5 h-5 text-muted-foreground" />
            نتيجة الفحص
          </h2>

          {scan.isPending && (
             <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
               <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
               <p>جاري البحث في قاعدة البيانات...</p>
             </div>
          )}

          {!scan.isPending && !scan.data && !scan.error && (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50 py-12">
              <ScanLine className="w-16 h-16 mb-4" />
              <p>في انتظار مسح البطاقة</p>
            </div>
          )}

          {scan.error && (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center text-destructive mb-4">
                <XCircle className="w-10 h-10" />
              </div>
              <h3 className="font-bold text-xl text-destructive mb-2">خطأ في الفحص</h3>
              <p className="text-muted-foreground">
                {(scan.error as any)?.message || "لم يتم العثور على المستفيد أو حدث خطأ."}
              </p>
              <button 
                onClick={() => { scan.reset(); setCardNumber(""); inputRef.current?.focus(); }}
                className="mt-6 px-6 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
              >
                مسح جديد
              </button>
            </div>
          )}

          {scan.data && (
            <div className="flex-1 flex flex-col h-full">
              <div className={cn(
                "p-4 rounded-xl border mb-6 text-center animate-in zoom-in duration-300",
                scan.data.alreadyDistributed 
                  ? "bg-amber-50 border-amber-200 text-amber-800" 
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              )}>
                {scan.data.alreadyDistributed ? (
                  <AlertTriangle className="w-10 h-10 mx-auto mb-2 text-amber-500" />
                ) : (
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                )}
                <h3 className="font-bold text-lg mb-1">{scan.data.message}</h3>
              </div>

              <div className="bg-muted/20 rounded-xl p-5 border border-border flex-1 space-y-4">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border shadow-sm shrink-0">
                    <User className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{scan.data.beneficiary.name}</h4>
                    <p className="text-sm text-muted-foreground font-mono">{scan.data.beneficiary.nationalId}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block mb-1 text-xs">حجم الأسرة</span>
                    <span className="font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-md">
                      {scan.data.beneficiary.familySize} أفراد
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-1 text-xs">رقم البطاقة</span>
                    <span className="font-mono font-medium">{scan.data.beneficiary.cardNumber || '-'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground block mb-1 text-xs flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> المركز المسجل
                    </span>
                    <span className="font-medium">{scan.data.beneficiary.centerName || 'غير محدد'}</span>
                  </div>
                </div>

                {scan.data.lastDistribution && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <span className="text-xs font-bold text-muted-foreground block mb-2">آخر استلام:</span>
                    <div className="bg-white p-3 rounded-lg border text-sm flex justify-between items-center">
                      <div>
                        <span className="font-medium block">{scan.data.lastDistribution.aidItemName || 'مساعدة عامة'}</span>
                        <span className="text-xs text-muted-foreground">{formatDateTime(scan.data.lastDistribution.distributedAt)}</span>
                      </div>
                      <span className="font-bold text-primary">{scan.data.lastDistribution.quantity} حصة</span>
                    </div>
                  </div>
                )}
              </div>

              {!scan.data.alreadyDistributed && (
                <button 
                  onClick={handleRecordDistribution}
                  disabled={create.isPending}
                  className="w-full mt-6 py-4 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50"
                >
                  {create.isPending ? "جاري التسجيل..." : "تأكيد وتسجيل الاستلام"}
                </button>
              )}
              
              {scan.data.alreadyDistributed && (
                <button 
                  onClick={() => { scan.reset(); setCardNumber(""); inputRef.current?.focus(); }}
                  className="w-full mt-6 py-4 bg-muted text-foreground rounded-xl font-bold hover:bg-muted/80 transition-all"
                >
                  مسح بطاقة أخرى
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
