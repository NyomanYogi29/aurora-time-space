"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  AiConfigDto,
  AiReasoningEffort,
  UpdateAiConfigRequest,
} from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Input } from "@aurora/ui/components/ui/input";
import { Select } from "@aurora/ui/components/ui/select";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@aurora/ui/components/ui/table";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatLocalizedDate } from "@/lib/format";
import { adminService } from "@/service/admin.service";

function AiConfigForm({
  config,
  isSaving,
  onSave,
}: {
  config: AiConfigDto;
  isSaving: boolean;
  onSave: (payload: UpdateAiConfigRequest) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("admin.ai");
  const [name, setName] = useState(config.name);
  const [modelName, setModelName] = useState(config.modelName);
  const [reasoningEffort, setReasoningEffort] = useState<AiReasoningEffort>(
    config.reasoningEffort ?? "low",
  );
  const [persona, setPersona] = useState(config.persona);
  const [systemPrompt, setSystemPrompt] = useState(config.systemPrompt);
  const [welcomeMessage, setWelcomeMessage] = useState(config.welcomeMessage);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      modelName: modelName.trim(),
      reasoningEffort,
      persona: persona.trim(),
      systemPrompt: systemPrompt.trim(),
      welcomeMessage: welcomeMessage.trim(),
    });
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="pb-3 border-b border-(--border-subtle) flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-(--text-primary)">
              {t("configTitle")}
            </h2>
            <p className="text-xs text-(--text-muted) mt-0.5">
              {t("lastUpdated", {
                date: formatLocalizedDate(config.updatedAt, locale),
              })}
            </p>
          </div>
          <Badge variant={config.isActive ? "success" : "secondary"}>
            {config.isActive ? t("active") : t("inactive")}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="ai-name"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("nameLabel")}
            </label>
            <Input
              id="ai-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ai-model"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("modelLabel")}
            </label>
            <Input
              id="ai-model"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              required
              className="font-mono-tabular"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ai-reasoning-effort"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("reasoningLabel")}
            </label>
            <Select
              id="ai-reasoning-effort"
              value={reasoningEffort}
              onChange={(e) =>
                setReasoningEffort(e.target.value as AiReasoningEffort)
              }
            >
              <option value="none">{t("reasoningOptions.none")}</option>
              <option value="minimal">{t("reasoningOptions.minimal")}</option>
              <option value="low">{t("reasoningOptions.low")}</option>
              <option value="medium">{t("reasoningOptions.medium")}</option>
              <option value="high">{t("reasoningOptions.high")}</option>
              <option value="xhigh">{t("reasoningOptions.xhigh")}</option>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ai-persona"
            className="block text-xs font-medium text-(--text-primary)"
          >
            {t("personaLabel")}
          </label>
          <Input
            id="ai-persona"
            value={persona}
            onChange={(e) => setPersona(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ai-system-prompt"
            className="block text-xs font-medium text-(--text-primary)"
          >
            {t("systemPromptLabel")}
          </label>
          <textarea
            id="ai-system-prompt"
            rows={4}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            required
            className="w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ai-welcome"
            className="block text-xs font-medium text-(--text-primary)"
          >
            {t("welcomeLabel")}
          </label>
          <Input
            id="ai-welcome"
            value={welcomeMessage}
            onChange={(e) => setWelcomeMessage(e.target.value)}
            required
          />
        </div>

        <Button
          type="submit"
          disabled={isSaving}
          className="min-h-10 px-5 text-xs font-semibold"
        >
          {isSaving ? t("saving") : t("saveConfig")}
        </Button>
      </form>
    </Card>
  );
}

export default function AdminAiPage() {
  const locale = useLocale();
  const t = useTranslations("admin.ai");
  const queryClient = useQueryClient();

  const configQuery = useQuery({
    queryKey: ["admin", "ai", "config"],
    queryFn: () => adminService.getAiConfig(),
  });

  const conversationsQuery = useQuery({
    queryKey: ["admin", "ai", "conversations"],
    queryFn: () => adminService.getAiConversations({ per_page: 20 }),
  });

  const guardrailQuery = useQuery({
    queryKey: ["admin", "ai", "guardrail-logs"],
    queryFn: () => adminService.getAiGuardrailLogs({ per_page: 20 }),
  });

  const updateConfigMutation = useMutation({
    mutationFn: (payload: UpdateAiConfigRequest) =>
      adminService.updateAiConfig(payload),
    onSuccess: () => {
      toast.success(t("toasts.saved"));
      void queryClient.invalidateQueries({ queryKey: ["admin", "ai"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t("toasts.saveError"));
    },
  });

  const conversations = conversationsQuery.data?.items ?? [];
  const guardrailLogs = guardrailQuery.data?.items ?? [];

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          {t("title")}
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-1">{t("subtitle")}</p>
      </div>

      <DataState
        isLoading={configQuery.isLoading}
        isError={configQuery.isError}
        error={configQuery.error}
        data={configQuery.data}
        onRetry={() => void configQuery.refetch()}
        loadingFallback={<Skeleton className="h-72 w-full rounded-lg" />}
        emptyFallback={
          <EmptyState
            title={t("emptyConfigTitle")}
            description={t("emptyConfigDesc")}
          />
        }
      >
        {(config) => (
          <AiConfigForm
            key={config.updatedAt}
            config={config}
            isSaving={updateConfigMutation.isPending}
            onSave={(payload) => updateConfigMutation.mutate(payload)}
          />
        )}
      </DataState>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          {t("conversationsTitle", { count: conversations.length })}
        </h2>

        <DataState
          isLoading={conversationsQuery.isLoading}
          isError={conversationsQuery.isError}
          error={conversationsQuery.error}
          data={conversations}
          isEmpty={(items) => items.length === 0}
          onRetry={() => void conversationsQuery.refetch()}
          loadingFallback={<Skeleton className="h-44 w-full rounded-lg" />}
          emptyFallback={
            <EmptyState
              title={t("emptyConversationsTitle")}
              description={t("emptyConversationsDesc")}
            />
          }
        >
          {(items) => (
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("table.id")}</TableHead>
                    <TableHead>{t("table.channel")}</TableHead>
                    <TableHead>{t("table.topic")}</TableHead>
                    <TableHead>{t("table.externalId")}</TableHead>
                    <TableHead>{t("table.updatedAt")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((conv) => (
                    <TableRow key={conv.id}>
                      <TableCell className="font-mono-tabular text-xs">
                        {conv.id.slice(0, 10)}...
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{conv.channel}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {conv.title ?? t("newConversation")}
                      </TableCell>
                      <TableCell className="font-mono-tabular text-xs text-(--text-muted)">
                        {conv.externalChatId ?? "-"}
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted)">
                        {formatLocalizedDate(conv.updatedAt, locale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </DataState>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          {t("guardrailTitle", { count: guardrailLogs.length })}
        </h2>

        <DataState
          isLoading={guardrailQuery.isLoading}
          isError={guardrailQuery.isError}
          error={guardrailQuery.error}
          data={guardrailLogs}
          isEmpty={(items) => items.length === 0}
          onRetry={() => void guardrailQuery.refetch()}
          loadingFallback={<Skeleton className="h-44 w-full rounded-lg" />}
          emptyFallback={
            <EmptyState
              title={t("emptyGuardrailTitle")}
              description={t("emptyGuardrailDesc")}
            />
          }
        >
          {(items) => (
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("table.channel")}</TableHead>
                    <TableHead>{t("table.category")}</TableHead>
                    <TableHead>{t("table.userMessage")}</TableHead>
                    <TableHead>{t("table.reason")}</TableHead>
                    <TableHead>{t("table.time")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Badge variant="secondary">{log.channel}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="warning">{log.category}</Badge>
                      </TableCell>
                      <TableCell className="text-xs max-w-xs truncate">
                        {log.userMessage}
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted) max-w-xs truncate">
                        {log.reason}
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted)">
                        {formatLocalizedDate(log.createdAt, locale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </DataState>
      </section>
    </main>
  );
}
