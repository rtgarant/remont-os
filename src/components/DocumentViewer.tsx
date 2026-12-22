import { Printer } from 'lucide-react';
import { createPortal } from 'react-dom';
import { OBJECT_INFO } from '../data/seed';
import type { DocumentItem, DocumentType } from '../types';
import { DEMO_TODAY, cn, formatDateLong } from '../utils/format';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface DocumentViewerProps {
  document: DocumentItem | null;
  onClose: () => void;
}

const DOC_TYPE_LABEL: Record<DocumentType, string> = {
  contract: 'Договор',
  estimate: 'Смета',
  act: 'Акт выполненных работ',
  warranty: 'Гарантийные обязательства',
  materials: 'Спецификация материалов',
};

const NUMERIC_HEADER = /сумм|стоимост|значени|количеств/i;

interface DocumentSheetProps {
  document: DocumentItem;
  /** Версия для печати рендерится в #print-root без рамки и тени. */
  forPrint?: boolean;
}

function DocumentSheet({ document: doc, forPrint = false }: DocumentSheetProps) {
  const content = (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D9D5CB] pb-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#85857F]">
            REMONT OS · Документы объекта
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[#5F5F59]">{OBJECT_INFO.address}</p>
        </div>
        <div className="text-left text-[11.5px] leading-relaxed text-[#5F5F59] sm:text-right">
          <p className="font-medium text-ink">{doc.number}</p>
          <p>от {formatDateLong(doc.date)}</p>
        </div>
      </header>

      <div className="mt-6">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7A7A73]">
          {DOC_TYPE_LABEL[doc.type]}
        </p>
        <h2 className="mt-1.5 font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[26px]">
          {doc.title}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#55564F]">{doc.description}</p>
      </div>

      <div className="mt-6 space-y-6">
        {doc.sections.map((section, sectionIndex) => (
          <section key={sectionIndex} className="break-inside-avoid">
            {section.heading && (
              <h3 className="font-display text-[15.5px] font-semibold tracking-[-0.01em] text-ink sm:text-[16.5px]">
                {section.heading}
              </h3>
            )}

            {section.paragraphs?.map((paragraph, paragraphIndex) => (
              <p
                key={paragraphIndex}
                className="mt-2 text-[13px] leading-relaxed text-[#3C3D39]"
              >
                {paragraph}
              </p>
            ))}

            {section.list && (
              <ul className="mt-2.5 space-y-1.5">
                {section.list.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    className="flex gap-2.5 text-[13px] leading-relaxed text-[#3C3D39]"
                  >
                    <span
                      className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.table && (
              <div className="mt-3 overflow-x-auto rounded-lg border border-[#E2DED5]">
                <table className="w-full border-collapse text-left text-[12px] sm:text-[13px]">
                  <thead>
                    <tr className="bg-[#F5F3EE]">
                      {section.table.headers.map((header, headerIndex) => (
                        <th
                          key={headerIndex}
                          scope="col"
                          className={cn(
                            'px-2.5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#6E6E67] sm:px-3.5',
                            NUMERIC_HEADER.test(header) && 'text-right',
                          )}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, rowIndex) => {
                      const isTotal = /^итого/i.test(row[0] ?? '');
                      return (
                        <tr
                          key={rowIndex}
                          className={cn(
                            'border-t border-[#ECE9E1]',
                            isTotal && 'bg-[#FAF9F5] font-semibold text-ink',
                          )}
                        >
                          {row.map((cell, cellIndex) => {
                            const numeric = NUMERIC_HEADER.test(
                              section.table?.headers[cellIndex] ?? '',
                            );
                            return (
                              <td
                                key={cellIndex}
                                className={cn(
                                  'px-2.5 py-2.5 align-top leading-snug text-[#3C3D39] sm:px-3.5',
                                  numeric && 'whitespace-nowrap text-right tabular-nums',
                                  cellIndex === 0 && !numeric && 'font-medium text-ink',
                                  isTotal && 'text-ink',
                                )}
                              >
                                {cell}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {section.note && (
              <p className="mt-3 rounded-lg border border-[#E8DCC4] bg-[#FBF7EE] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#6B5226]">
                {section.note}
              </p>
            )}
          </section>
        ))}
      </div>

      <div className="mt-8 border-t border-[#D9D5CB] pt-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A7A73]">
          Стороны
        </p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {doc.signatures.map((signature) => {
            const [rolePart, namePart] = signature.split(':').map((part) => part.trim());
            return (
              <div key={signature}>
                <p className="text-[11.5px] font-medium text-[#5F5F59]">{rolePart}</p>
                <div className="mt-2 flex items-end gap-3">
                  <span
                    className="block h-7 w-28 shrink-0 border-b border-[#B3AFA5]"
                    aria-hidden="true"
                  />
                  <span className="pb-0.5 text-[13px] font-medium leading-snug text-ink">
                    {namePart ?? ''}
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] text-[#9B9A92]">подпись стороны</p>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DED5] pt-3 text-[10.5px] text-[#9B9A92]">
        <span>Документ сформирован в REMONT OS · {formatDateLong(DEMO_TODAY)}</span>
        <span>
          {doc.pages} стр. · {doc.size}
        </span>
      </footer>
    </>
  );

  if (forPrint) {
    return <div className="bg-white text-ink">{content}</div>;
  }

  return (
    <div className="bg-[#EFEDE7] px-3 py-5 sm:px-6 sm:py-7">
      <article className="mx-auto w-full max-w-[760px] rounded-xl border border-line bg-white p-5 shadow-card sm:p-9">
        {content}
      </article>
    </div>
  );
}

export function DocumentViewer({ document: doc, onClose }: DocumentViewerProps) {
  const open = Boolean(doc);
  const printRoot = typeof window !== 'undefined' ? window.document.getElementById('print-root') : null;

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="xl"
        title={doc ? DOC_TYPE_LABEL[doc.type] : 'Документ'}
        description={doc ? `${doc.number} · от ${formatDateLong(doc.date)}` : undefined}
        footer={
          doc ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="hidden text-[12px] leading-relaxed text-muted sm:block">
                Документ откроется в системном окне печати — его можно распечатать или сохранить в
                PDF.
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:shrink-0">
                <Button variant="secondary" onClick={onClose}>
                  Закрыть
                </Button>
                <Button onClick={() => window.print()}>
                  <Printer size={16} aria-hidden="true" />
                  Распечатать документ
                </Button>
              </div>
            </div>
          ) : undefined
        }
      >
        {doc ? <DocumentSheet document={doc} /> : null}
      </Modal>

      {open && doc && printRoot
        ? createPortal(<DocumentSheet document={doc} forPrint />, printRoot)
        : null}
    </>
  );
}
