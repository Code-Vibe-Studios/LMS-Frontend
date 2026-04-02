"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, X } from "lucide-react";

import { LoadingButton } from "@/components/shared/loading-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: "default" | "destructive";
  isLoading?: boolean;
  onConfirm: () => void;
}

export function ConfirmActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  confirmVariant = "default",
  isLoading,
  onConfirm,
}: ConfirmActionDialogProps) {
  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2">
          <Card>
            <CardContent className="space-y-6 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="rounded-full bg-warning/25 p-3 text-warning-foreground">
                    <AlertTriangle className="size-5" />
                  </div>
                  <div className="space-y-2">
                    <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
                    <Dialog.Description className="text-sm leading-6 text-muted-foreground">
                      {description}
                    </Dialog.Description>
                  </div>
                </div>
                <Dialog.Close asChild>
                  <Button size="icon" variant="ghost">
                    <X className="size-4" />
                  </Button>
                </Dialog.Close>
              </div>

              <div className="flex justify-end gap-3">
                <Dialog.Close asChild>
                  <Button variant="outline">Cancel</Button>
                </Dialog.Close>
                <LoadingButton
                  isLoading={isLoading}
                  loadingLabel="Processing..."
                  onClick={onConfirm}
                  variant={confirmVariant}
                >
                  {confirmLabel}
                </LoadingButton>
              </div>
            </CardContent>
          </Card>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
