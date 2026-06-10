/**
 * Post Update Modal Component
 * Form for posting a campaign progress update (title + body).
 * The Creator Agreement mandates at least monthly updates.
 */

"use client";

import { useState } from "react";
import { toast } from "sonner";
import Modal from "@/components/ui/modal";

interface PostUpdateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectName: string;
  posting: boolean;
  onPost: (title: string, body: string) => Promise<boolean>;
}

export function PostUpdateModal({
  open,
  onOpenChange,
  projectName,
  posting,
  onPost,
}: PostUpdateModalProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const handleSubmit = async () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Please fill in both the title and the update text.");
      return;
    }
    const success = await onPost(title.trim(), body.trim());
    if (success) {
      setTitle("");
      setBody("");
      onOpenChange(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Post Update"
      subtitle={projectName}
      size="lg"
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="update-title"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Title
          </label>
          <input
            id="update-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Production has started!"
            maxLength={120}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="update-body"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Update
          </label>
          <textarea
            id="update-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your progress with your supporters — what happened, what's next, and how it affects reward delivery."
            rows={6}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors resize-y"
          />
          <p className="text-xs text-muted mt-2">
            Posted updates are visible to all your supporters. Remember: you
            committed to posting at least one update per month.
          </p>
        </div>

        <div className="flex gap-4 pt-2">
          <button
            onClick={handleSubmit}
            disabled={posting}
            className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
          >
            {posting ? "Posting..." : "Post Update"}
          </button>
          <button
            onClick={() => onOpenChange(false)}
            disabled={posting}
            className="flex-1 border border-border bg-[var(--surface)] text-foreground px-6 py-3 text-sm font-normal hover:bg-background transition-colors rounded-lg disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
