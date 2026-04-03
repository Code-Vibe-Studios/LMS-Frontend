"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

interface RemoveMemberConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function RemoveMemberConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Remove member",
  isLoading,
  onClose,
  onConfirm,
}: RemoveMemberConfirmDialogProps) {
  return (
    <Modal
      description={description}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button disabled={isLoading} type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button isLoading={isLoading} type="button" variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      }
      open={open}
      size="md"
      title={title}
      onClose={onClose}
    >
      <div className="rounded-[24px] border border-danger-500/15 bg-danger-50 px-5 py-5 text-sm leading-6 text-danger-500">
        This change updates the live batch membership immediately. You can add the member back later if needed.
      </div>
    </Modal>
  );
}
