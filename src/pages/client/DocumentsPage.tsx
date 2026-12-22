import {
  Calculator,
  ClipboardCheck,
  Eye,
  FileSignature,
  FileText,
  Package,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { DocumentViewer } from '../../components/DocumentViewer';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAppStore } from '../../store/useAppStore';
import type { DocumentType } from '../../types';
import { cn, formatDateLong, pluralize } from '../../utils/format';

const DOC_META: Record<DocumentType, { label: string; icon: LucideIcon; wrap: string }> = {
  contract: {
    label: 'Договор',
    icon: FileSignature,
    wrap: 'border-[#D3E0D8] bg-forest-soft text-forest',
  },
  estimate: {
    label: 'Смета',
    icon: Calculator,
    wrap: 'border-[#D8E2E9] bg-info-soft text-info',
  },
  act: {
    label: 'Акт',
    icon: ClipboardCheck,
    wrap: 'border-[#D5E4DA] bg-success-soft text-success',
  },
  warranty: {
    label: 'Гарантия',
    icon: ShieldCheck,
    wrap: 'border-[#EDDFC7] bg-warning-soft text-warning',
  },
  materials: {
    label: 'Спецификация',
    icon: Package,
    wrap: 'border-line bg-[#F5F3EE] text-[#66665F]',
  },
};

export function DocumentsPage() {
  const documents = useAppStore((state) => state.documents);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);

  const activeDocument = documents.find((doc) => doc.id === activeDocId) ?? null;
  const totalPages = documents.reduce((sum, doc) => sum + doc.pages, 0);

  return (
    <>
      <Header
        eyebrow="Документы"
        title="Документы объекта"
        subtitle="Договор, смета, акты и гарантийные обязательства. Любой документ можно открыть, распечатать или сохранить в PDF."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-[12.5px] text-[#5F5F59] shadow-card">
            <FileText size={15} className="text-forest" aria-hidden="true" />
            {documents.length} {pluralize(documents.length, ['документ', 'документа', 'документов'])} ·{' '}
            {totalPages} {pluralize(totalPages, ['страница', 'страницы', 'страниц'])}
          </span>
        }
      />

      {documents.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileText}
            title="Документов пока нет"
            description="Как только прораб загрузит договор и смету, они появятся в этом разделе."
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {documents.map((doc) => {
            const meta = DOC_META[doc.type];
            const Icon = meta.icon;
            return (
              <article
                key={doc.id}
                className="card flex flex-col p-5 transition-all duration-150 hover:border-[#D2CEC3] hover:shadow-lift sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                      meta.wrap,
                    )}
                  >
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-line bg-[#FBFAF7] px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
                    PDF · {doc.size}
                  </span>
                </div>

                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {meta.label}
                </p>
                <h2 className="mt-1 font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-[18px]">
                  {doc.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{doc.description}</p>

                <dl className="mt-4 space-y-1.5 border-t border-line-soft pt-3.5 text-[12px]">
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Номер</dt>
                    <dd className="text-right font-medium leading-snug text-[#4E4F4A]">
                      {doc.number}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Дата</dt>
                    <dd className="text-right text-[#4E4F4A]">{formatDateLong(doc.date)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Объём</dt>
                    <dd className="text-right text-[#4E4F4A]">
                      {doc.pages} {pluralize(doc.pages, ['страница', 'страницы', 'страниц'])}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto pt-5">
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => setActiveDocId(doc.id)}
                    aria-label={`Открыть документ «${doc.title}»`}
                  >
                    <Eye size={15} aria-hidden="true" />
                    Открыть документ
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DocumentViewer document={activeDocument} onClose={() => setActiveDocId(null)} />
    </>
  );
}
