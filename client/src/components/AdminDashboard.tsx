import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { GlassCard } from "./GlassCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/contexts/AdminContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ServiceRequest, AdminSession, UpdateServiceRequest, AdminName } from "@shared/schema";
import { CheckCircle, XCircle, Clock, User, Mail, Phone, DollarSign, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function AdminDashboard() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { toast } = useToast();
  const { adminName } = useAdmin();

  const { data: requests = [] } = useQuery<ServiceRequest[]>({
    queryKey: ['/api/requests'],
    refetchInterval: 3000,
  });

  const { data: adminSessions = [] } = useQuery<AdminSession[]>({
    queryKey: ['/api/admin/status'],
    refetchInterval: 5000,
  });

  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [response, setResponse] = useState("");
  const [respondAs, setRespondAs] = useState<AdminName>(adminName || "Xyous");

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateServiceRequest;
    }) => {
      return await apiRequest("PATCH", `/api/requests/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/requests'] });
      setSelectedRequest(null);
      setResponse("");
      toast({
        title: t.common.success,
        description: "Request updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: t.common.error,
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleRespond = (status: "accepted" | "rejected") => {
    if (!selectedRequest || !response.trim()) {
      toast({
        title: t.common.error,
        description: "Please provide a response message",
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate({
      id: selectedRequest,
      data: {
        status,
        adminResponse: response,
        respondedBy: respondAs,
      },
    });
  };

  const onlineAdmins = adminSessions.filter(s => s.isOnline);
  const pendingRequests = requests.filter(r => r.status === "pending");
  const allRequests = [...requests].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            {t.admin.dashboard}
          </h1>
          <Badge variant="outline" className="glass border-primary text-primary px-4 py-2 text-sm">
            {adminName}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">{t.admin.onlineAdmins}</h3>
            <div className="space-y-2">
              {adminSessions.map((session) => (
                <div key={session.id} className="flex items-center gap-2" data-testid={`admin-${session.adminName.toLowerCase()}`}>
                  <div className={`h-2 w-2 rounded-full ${session.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                  <span className="text-foreground font-medium">{session.adminName}</span>
                  {session.isOnline && (
                    <span className="text-xs text-green-500">Online</span>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">{t.admin.pending}</h3>
            <div className="text-3xl font-bold text-primary">{pendingRequests.length}</div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Requests</h3>
            <div className="text-3xl font-bold text-foreground">{requests.length}</div>
          </GlassCard>
        </div>

        <GlassCard className="p-6">
          <h2 className="text-2xl font-bold text-foreground mb-6">{t.admin.serviceRequests}</h2>

          {allRequests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-no-requests">
              <Clock className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>{t.admin.noRequests}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {allRequests.map((request) => (
                <GlassCard
                  key={request.id}
                  className="p-6 hover"
                  data-testid={`card-request-${request.id}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold text-foreground" data-testid={`text-client-${request.id}`}>{request.clientName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          <span>{request.email}</span>
                        </div>
                        {request.phone && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            <span>{request.phone}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <Badge
                          variant={
                            request.status === "accepted"
                              ? "default"
                              : request.status === "rejected"
                              ? "destructive"
                              : "secondary"
                          }
                          className="glass"
                          data-testid={`badge-status-${request.id}`}
                        >
                          {request.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                          {request.status === "accepted" && <CheckCircle className="h-3 w-3 mr-1" />}
                          {request.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                          {t.admin[request.status as keyof typeof t.admin] || request.status}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">{t.admin.service}:</span>
                        <span className="ml-2 text-foreground font-medium">{request.serviceType}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-primary" />
                        <span className="text-foreground font-bold">${request.estimatedPrice}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">{t.admin.description}:</p>
                      <p className="text-sm text-muted-foreground">{request.description}</p>
                    </div>

                    {request.adminResponse && (
                      <div className="glass rounded-lg p-4 space-y-2">
                        <p className="text-sm font-medium text-primary">{t.admin.adminResponse}:</p>
                        <p className="text-sm text-foreground">{request.adminResponse}</p>
                        {request.respondedBy && (
                          <p className="text-xs text-muted-foreground">
                            {t.admin.respondedBy}: {request.respondedBy}
                          </p>
                        )}
                      </div>
                    )}

                    {request.status === "pending" && (
                      <div className="space-y-4 pt-4 border-t border-white/10">
                        {selectedRequest === request.id ? (
                          <div className="space-y-4 animate-scale-in">
                            <Select value={respondAs} onValueChange={(value) => setRespondAs(value as AdminName)}>
                              <SelectTrigger className="glass border-white/20" data-testid={`select-respond-as-${request.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="glass border-white/20">
                                <SelectItem value="Xyous">Xyous</SelectItem>
                                <SelectItem value="ZVX">ZVX</SelectItem>
                              </SelectContent>
                            </Select>

                            <Textarea
                              value={response}
                              onChange={(e) => setResponse(e.target.value)}
                              placeholder={t.admin.responsePlaceholder}
                              rows={4}
                              className="glass border-white/20 focus:border-primary resize-none"
                              data-testid={`textarea-response-${request.id}`}
                            />

                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleRespond("accepted")}
                                disabled={updateMutation.isPending}
                                className="flex-1 bg-green-600 hover:bg-green-700"
                                data-testid={`button-accept-${request.id}`}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                {t.admin.accept}
                              </Button>
                              <Button
                                onClick={() => handleRespond("rejected")}
                                disabled={updateMutation.isPending}
                                variant="destructive"
                                className="flex-1"
                                data-testid={`button-reject-${request.id}`}
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                {t.admin.reject}
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedRequest(null);
                                  setResponse("");
                                }}
                                variant="outline"
                                className="glass border-white/20"
                                data-testid={`button-cancel-${request.id}`}
                              >
                                {t.common.cancel}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            onClick={() => setSelectedRequest(request.id)}
                            className="w-full bg-gradient-to-r from-primary to-accent"
                            data-testid={`button-respond-${request.id}`}
                          >
                            Respond to Request
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
