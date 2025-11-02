import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { GlassCard } from "./GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";
import { insertServiceRequestSchema, type InsertServiceRequest } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CheckCircle } from "lucide-react";

interface ServiceRequestFormProps {
  onSuccess?: () => void;
}

export function ServiceRequestForm({ onSuccess }: ServiceRequestFormProps) {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<InsertServiceRequest>({
    resolver: zodResolver(insertServiceRequestSchema),
    defaultValues: {
      clientName: "",
      email: "",
      phone: "",
      serviceType: "",
      description: "",
      estimatedPrice: 0,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertServiceRequest) => {
      return await apiRequest("POST", "/api/requests", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/requests'] });
      setSubmitted(true);
      toast({
        title: t.common.success,
        description: t.request.success,
      });
      setTimeout(() => {
        onSuccess?.();
        setSubmitted(false);
        form.reset();
      }, 2000);
    },
    onError: (error: Error) => {
      toast({
        title: t.common.error,
        description: error.message || t.request.error,
        variant: "destructive",
      });
    },
  });

  if (submitted) {
    return (
      <GlassCard className="p-8 md:p-12 max-w-2xl mx-auto text-center animate-scale-in">
        <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4 animate-pulse-glow" />
        <h3 className="text-2xl font-bold text-foreground mb-2">{t.common.success}!</h3>
        <p className="text-muted-foreground">{t.request.success}</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-6 md:p-8 max-w-2xl mx-auto animate-scale-in">
      <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
        {t.request.title}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
          <FormField
            control={form.control}
            name="clientName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">{t.request.name}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder={t.request.namePlaceholder}
                    className="glass border-white/20 focus:border-primary transition-all"
                    data-testid="input-client-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">{t.request.email}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    placeholder={t.request.emailPlaceholder}
                    className="glass border-white/20 focus:border-primary transition-all"
                    data-testid="input-email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">{t.request.phone}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder={t.request.phonePlaceholder}
                    className="glass border-white/20 focus:border-primary transition-all"
                    data-testid="input-phone"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="serviceType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">{t.request.serviceType}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger
                      className="glass border-white/20 focus:border-primary transition-all"
                      data-testid="select-service-type"
                    >
                      <SelectValue placeholder={t.request.selectService} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="glass border-white/20">
                    <SelectItem value="webDevelopment" data-testid="option-web-development">{t.services.webDevelopment}</SelectItem>
                    <SelectItem value="mobileApp" data-testid="option-mobile-app">{t.services.mobileApp}</SelectItem>
                    <SelectItem value="uiDesign" data-testid="option-ui-design">{t.services.uiDesign}</SelectItem>
                    <SelectItem value="consulting" data-testid="option-consulting">{t.services.consulting}</SelectItem>
                    <SelectItem value="maintenance" data-testid="option-maintenance">{t.services.maintenance}</SelectItem>
                    <SelectItem value="other" data-testid="option-other">{t.services.other}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">{t.request.description}</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder={t.request.descriptionPlaceholder}
                    rows={4}
                    className="glass border-white/20 focus:border-primary transition-all resize-none"
                    data-testid="textarea-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="estimatedPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">{t.request.estimatedPrice}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="1"
                    max="100"
                    placeholder={t.request.pricePlaceholder}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    className="glass border-white/20 focus:border-primary transition-all"
                    data-testid="input-price"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            disabled={mutation.isPending}
            className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-glow-blue transition-all duration-300"
            data-testid="button-submit-request"
          >
            {mutation.isPending ? t.request.submitting : t.request.submit}
          </Button>
        </form>
      </Form>
    </GlassCard>
  );
}
