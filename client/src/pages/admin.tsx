import { useEffect } from "react";
import { useLocation } from "wouter";
import { AdminDashboard } from "@/components/AdminDashboard";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/contexts/AdminContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";
import { useAdminWebSocket } from "@/hooks/useAdminWebSocket";
import { LogOut } from "lucide-react";

export default function Admin() {
  const { isAdmin, logout } = useAdmin();
  const [, setLocation] = useLocation();
  const { language } = useLanguage();
  const t = useTranslation(language);
  useAdminWebSocket();

  useEffect(() => {
    if (!isAdmin) {
      setLocation('/');
    }
  }, [isAdmin, setLocation]);

  if (!isAdmin) {
    return null;
  }

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            Xyous Service Hub
          </h1>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="glass hover-elevate active-elevate-2"
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {t.admin.logout}
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-24">
        <AdminDashboard />
      </div>
    </div>
  );
}
