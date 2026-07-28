"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import LoadingState from "@/components/ui/loading-state";
import ActionButton from "@/components/ui/action-button";
import { useAdminTestimonialsData } from "./_hooks/use-admin-testimonials-data";
import { TestimonialFormModal, TestimonialsTable } from "./_components";
import type { TestimonialRow } from "./_types/admin-testimonials.types";

export default function AdminTestimonialsPage() {
  const t = useTranslations("adminTestimonials");
  const { rows, loading, togglePublished, remove, save } =
    useAdminTestimonialsData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TestimonialRow | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (row: TestimonialRow) => {
    setEditing(row);
    setFormOpen(true);
  };

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        right={<ActionButton label={t("newButton")} onClick={openCreate} />}
      />
      <TestimonialsTable
        rows={rows}
        onEdit={openEdit}
        onTogglePublished={togglePublished}
        onDelete={remove}
      />
      {formOpen && (
        <TestimonialFormModal
          key={editing?.id ?? "new"}
          row={editing}
          onClose={() => setFormOpen(false)}
          onSave={save}
        />
      )}
    </div>
  );
}
