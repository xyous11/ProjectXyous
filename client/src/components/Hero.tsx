import { GlassCard } from "./GlassCard";
import { OnlineStatus } from "./OnlineStatus";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";

interface HeroProps {
  onRequestService: () => void;
}

export function Hero({ onRequestService }: HeroProps) {
  const { language } = useLanguage();
  const t = useTranslation(language);

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 pointer-events-none" />
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 max-w-4xl w-full mx-auto text-center animate-fade-in">
        <div className="mb-8 flex justify-center">
          <OnlineStatus />
        </div>

        <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent animate-slide-up">
          {t.hero.title}
        </h1>

        <p className="text-xl md:text-2xl font-medium text-muted-foreground mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          {t.hero.subtitle}
        </p>

        <p className="text-lg text-muted-foreground/80 mb-12 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
          {t.hero.description}
        </p>

        <GlassCard className="p-8 md:p-12 max-w-2xl mx-auto animate-scale-in" style={{ animationDelay: '0.3s' }}>
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">X</span>
              </div>
              <div className="h-1 w-16 bg-gradient-to-r from-primary to-accent rounded-full" />
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">Z</span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              Xyous & ZVX - Professional Service Experts
            </p>

            <Button
              size="lg"
              onClick={onRequestService}
              className="w-full md:w-auto px-8 py-6 text-lg font-semibold bg-gradient-to-r from-primary to-accent hover:shadow-glow-blue transition-all duration-300"
              data-testid="button-get-started"
            >
              {t.hero.getStarted}
              <ArrowRight className={cn("h-5 w-5", language === 'ar' ? 'mr-2 rotate-180' : 'ml-2')} />
            </Button>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
