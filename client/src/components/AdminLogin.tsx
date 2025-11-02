import { useState } from "react";
import { GlassCard } from "./GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin } from "@/contexts/AdminContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";
import { Shield } from "lucide-react";
import type { AdminName } from "@shared/schema";

interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminLogin({ isOpen, onClose }: AdminLoginProps) {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { login } = useAdmin();
  const [code, setCode] = useState("");
  const [selectedAdmin, setSelectedAdmin] = useState<AdminName>("Xyous");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await login(selectedAdmin, code);
    
    if (success) {
      onClose();
      setCode("");
      setError("");
    } else {
      setError("Invalid code");
      setTimeout(() => setError(""), 2000);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass border-white/20 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2 text-foreground">
            <Shield className="h-6 w-6 text-primary" />
            {t.admin.loginTitle}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {t.admin.enterCode}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              {t.admin.respondAs}
            </label>
            <Select value={selectedAdmin} onValueChange={(value) => setSelectedAdmin(value as AdminName)}>
              <SelectTrigger className="glass border-white/20" data-testid="select-admin-name">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass border-white/20">
                <SelectItem value="Xyous" data-testid="option-xyous">Xyous</SelectItem>
                <SelectItem value="ZVX" data-testid="option-zvx">ZVX</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t.admin.enterCode}
              className="glass border-white/20 focus:border-primary"
              data-testid="input-admin-code"
            />
            {error && (
              <p className="text-sm text-destructive animate-pulse">{error}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-glow-blue"
            data-testid="button-admin-login"
          >
            {t.admin.login}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
