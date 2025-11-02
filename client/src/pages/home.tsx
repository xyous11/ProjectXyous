import { useState } from "react";
import { Hero } from "@/components/Hero";
import { ServiceRequestForm } from "@/components/ServiceRequestForm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { AdminLogin } from "@/components/AdminLogin";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";
import { useAdmin } from "@/contexts/AdminContext";
import { useLocation } from "wouter";
import { LogOut } from "lucide-react";

export default function Home() {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { isAdmin, logout } = useAdmin();
  const [, setLocation] = useLocation();

  const handleTermsClick = () => {
    setShowAdminLogin(true);
  };

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  if (isAdmin) {
    setLocation('/admin');
    return null;
  }

  return (
    <div className="min-h-screen relative">
      <nav className="fixed top-0 left-0 right-0 z-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={handleTermsClick}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-terms"
          >
            {t.nav.termsAndConditions}
          </button>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
          </div>
        </div>
      </nav>

      {!showRequestForm ? (
        <Hero onRequestService={() => setShowRequestForm(true)} />
      ) : (
        <div className="min-h-screen flex items-center justify-center px-4 py-24">
          <div className="w-full max-w-2xl animate-scale-in">
            <Button
              variant="ghost"
              onClick={() => setShowRequestForm(false)}
              className="mb-4 glass hover-elevate active-elevate-2"
              data-testid="button-back"
            >
              ← {t.nav.home}
            </Button>
            <ServiceRequestForm onSuccess={() => setShowRequestForm(false)} />
          </div>
        </div>
      )}

      <AdminLogin isOpen={showAdminLogin} onClose={() => setShowAdminLogin(false)} />
    </div>
  );
}
