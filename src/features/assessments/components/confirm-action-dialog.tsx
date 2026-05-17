"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function AssessmentConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  tone = "danger",
  isLoading,
  children,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "danger" | "primary";
  isLoading?: boolean;
  children?: ReactNode;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <Modal
      description={description}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button disabled={isLoading} type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button isLoading={isLoading} type="button" variant={tone === "danger" ? "danger" : "primary"} onClick={() => void onConfirm()}>
            {confirmLabel}
          </Button>
        </div>
      }
      open={open}
      size="md"
      title={title}
      onClose={onClose}
    >
      <div
        className={
          tone === "danger"
            ? "rounded-[24px] border border-danger-500/15 bg-danger-50 px-5 py-5 text-sm leading-6 text-danger-500"
            : "rounded-[24px] border border-ocean-200 bg-ocean-50 px-5 py-5 text-sm leading-6 text-ocean-600"
        }
      >
        The assessment workflow updates after this action. Students and reviewers will see the new state once the change is saved.
      </div>
      {children}
    </Modal>
  );
}
