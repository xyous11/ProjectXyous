import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleLanguage}
      className="glass rounded-xl hover-elevate active-elevate-2"
      data-testid="button-language-toggle"
    >
      <Globe className="h-5 w-5" />
      <span className="sr-only">{language === 'en' ? 'العربية' : 'English'}</span>
      <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs font-semibold bg-primary text-primary-foreground rounded-md">
        {language.toUpperCase()}
      </span>
    </Button>
  );
}
