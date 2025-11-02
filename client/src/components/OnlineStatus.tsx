import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import type { AdminSession } from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";

export function OnlineStatus() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  
  const { data: adminSessions = [] } = useQuery<AdminSession[]>({
    queryKey: ['/api/admin/status'],
    refetchInterval: 5000,
  });

  const onlineCount = adminSessions.filter(session => session.isOnline).length;
  const totalAdmins = 2;

  return (
    <div className="glass rounded-xl px-4 py-2 shadow-glass flex items-center gap-2" data-testid="status-admin-online">
      <div className="relative flex items-center">
        <div className={cn(
          "h-3 w-3 rounded-full",
          onlineCount > 0 ? "bg-green-500 animate-pulse-glow" : "bg-gray-500"
        )} />
        {onlineCount > 0 && (
          <div className="absolute inset-0 h-3 w-3 rounded-full bg-green-500 opacity-50 animate-ping" />
        )}
      </div>
      <span className="text-sm font-medium text-foreground">
        {onlineCount}/{totalAdmins} {t.hero.adminsOnline}
      </span>
    </div>
  );
}
