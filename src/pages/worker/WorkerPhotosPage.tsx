import {
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  Info,
  LoaderCircle,
  Send,
  X,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { Header } from '../../components/layout/Header';
import { PhotoViewer } from '../../components/PhotoViewer';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAppStore } from '../../store/useAppStore';
import { useToastStore } from '../../store/useToastStore';
import { cn, formatEventTime, pluralize } from '../../utils/format';
import { prepareImageFile, type PreparedImage } from '../../utils/image';
import { stageStatusMeta } from '../../utils/status';

const MAX_PHOTOS = 4;
const MAX_COMMENT_LENGTH = 400;
const SUBMIT_DELAY_MS = 700;

const TIPS = [
  'Сделайте 2–4 снимка с разных ракурсов: общий план и детали.',
  'Снимайте при хорошем освещении, чтобы были видны плоскость и углы.',
  'Коротко опишите в комментарии, что сделано и каким материалом.',
];

interface FormErrors {
  stage?: string;
  photos?: string;
  comment?: string;
}

export function WorkerPhotosPage() {
  const stages = useAppStore((state) => state.stages);
  const storePhotos = useAppStore((state) => state.photos);
  const tasks = useAppStore((state) => state.tasks);
  const addPhotoReport = useAppStore((state) => state.addPhotoReport);
  const pushToast = useToastStore((state) => state.pushToast);

  const [stageId, setStageId] = useState('stage-5');
  const [attachments, setAttachments] = useState<PreparedImage[]>([]);
  const [comment, setComment] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<number | null>(null);
  const dragDepthRef = useRef(0);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const orderedStages = [...stages].sort((a, b) => a.order - b.order);
  const stageMap = new Map(stages.map((stage) => [stage.id, stage]));
  const selectedStage = stageMap.get(stageId);

  const sortedPhotos = [...storePhotos].sort(
    (a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime(),
  );
  const recentPhotos = sortedPhotos.slice(0, 8);

  const busy = processing || submitting;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || busy) return;

    const incoming = Array.from(fileList);
    const slots = MAX_PHOTOS - attachments.length;
    if (slots <= 0) {
      pushToast({
        variant: 'error',
        title: 'Достигнут лимит фото',
        description:
          'К одному отчёту можно приложить не больше 4 фотографий. Удалите лишние, чтобы добавить новые.',
      });
      return;
    }

    const accepted = incoming.slice(0, slots);
    const skipped = incoming.length - accepted.length;

    setProcessing(true);
    setErrors((prev) => ({ ...prev, photos: undefined }));

    const prepared: PreparedImage[] = [];
    const failed: string[] = [];

    for (const file of accepted) {
      try {
        prepared.push(await prepareImageFile(file));
      } catch (error) {
        failed.push(
          error instanceof Error ? error.message : `Не удалось обработать файл «${file.name}»`,
        );
      }
    }

    if (prepared.length > 0) {
      setAttachments((prev) => [...prev, ...prepared].slice(0, MAX_PHOTOS));
    }
    setProcessing(false);

    if (failed.length > 0) {
      pushToast({
        variant: 'error',
        title: failed.length === 1 ? 'Файл не добавлен' : 'Часть файлов не добавлена',
        description: failed.slice(0, 2).join(' · '),
      });
    } else if (skipped > 0) {
      pushToast({
        variant: 'info',
        title: 'Можно приложить не больше 4 фото',
        description: `Добавлены первые ${accepted.length} ${pluralize(accepted.length, ['фотография', 'фотографии', 'фотографий'])} из ${incoming.length} выбранных.`,
      });
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    void handleFiles(files);
    // Сбрасываем значение, чтобы можно было повторно выбрать тот же файл.
    event.target.value = '';
  };

  const handleDragEnter = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (busy || attachments.length >= MAX_PHOTOS) return;
    dragDepthRef.current += 1;
    setDragActive(true);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragActive(false);
    if (busy) return;
    void handleFiles(event.dataTransfer.files);
  };

  const removeAttachment = (index: number) => {
    if (busy) return;
    setAttachments((prev) => {
      const next = prev.filter((_, itemIndex) => itemIndex !== index);
      if (next.length > 0) setErrors((current) => ({ ...current, photos: undefined }));
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const cleanComment = comment.trim();
    const nextErrors: FormErrors = {};

    if (!selectedStage) {
      nextErrors.stage = 'Выберите этап, к которому относится фотоотчёт.';
    }
    if (attachments.length === 0) {
      nextErrors.photos = 'Добавьте хотя бы одну фотографию выполненной работы.';
    }
    if (!cleanComment) {
      nextErrors.comment = 'Коротко опишите, что сделано на фото.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      pushToast({
        variant: 'error',
        title: 'Фотоотчёт не отправлен',
        description: nextErrors.comment ?? nextErrors.photos ?? nextErrors.stage,
      });
      if (nextErrors.comment) commentRef.current?.focus();
      return;
    }

    const reportStage = selectedStage;
    const reportImages = attachments;
    const reportComment = cleanComment;

    setSubmitting(true);

    // Небольшая задержка показывает состояние отправки и имитирует сохранение на сервер.
    timerRef.current = window.setTimeout(() => {
      const photoTaskBefore = tasks.find((task) => task.id === 'task-photo-report');

      addPhotoReport({
        stageId: reportStage ? reportStage.id : stageId,
        comment: reportComment,
        images: reportImages,
      });

      setSubmitting(false);
      setAttachments([]);
      setComment('');
      setErrors({});
      timerRef.current = null;

      pushToast({
        variant: 'success',
        title: 'Фотоотчёт отправлен',
        description: `${reportImages.length} фото по этапу «${reportStage?.title ?? ''}» уже в галерее клиента и в истории событий.`,
      });

      if (photoTaskBefore && photoTaskBefore.status !== 'done') {
        pushToast({
          variant: 'success',
          title: 'Задача «Сделать фотоотчёт» выполнена',
          description: 'Она закрылась автоматически — клиент увидит это в истории событий.',
        });
      }
    }, SUBMIT_DELAY_MS);
  };

  return (
    <>
      <Header
        eyebrow="Фотоотчёты"
        title="Фотоотчёты объекта"
        subtitle="Загрузите фото выполненных работ — они сразу появятся в галерее клиента и в истории событий."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-[12.5px] text-[#5F5F59] shadow-card">
            <Camera size={15} className="text-forest" aria-hidden="true" />
            {storePhotos.length} фото на объекте
          </span>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Форма нового фотоотчёта */}
        <form onSubmit={handleSubmit} noValidate className="card min-w-0 p-5 sm:p-6">
          <SectionHeading
            title="Новый фотоотчёт"
            subtitle="Фото сразу появятся в галерее клиента, а задача «Сделать фотоотчёт» закроется автоматически."
          />

          {/* Этап */}
          <div className="mt-5">
            <label htmlFor="report-stage" className="block text-[12.5px] font-medium text-ink">
              Этап работ <span className="text-danger">*</span>
            </label>
            <div className="relative mt-1.5">
              <select
                id="report-stage"
                value={stageId}
                disabled={submitting}
                onChange={(event) => {
                  setStageId(event.target.value);
                  setErrors((prev) => ({ ...prev, stage: undefined }));
                }}
                className={cn(
                  'input-base appearance-none pr-10',
                  errors.stage && 'border-danger/60',
                )}
              >
                {orderedStages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {String(stage.order).padStart(2, '0')} · {stage.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
            </div>
            {selectedStage && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px] text-muted">
                <span>
                  Этап {selectedStage.order} из {orderedStages.length}
                </span>
                <span aria-hidden="true">·</span>
                <StatusBadge
                  label={stageStatusMeta[selectedStage.status].label}
                  tone={stageStatusMeta[selectedStage.status].tone}
                />
                <span>Ответственный — {selectedStage.responsible}</span>
              </div>
            )}
            {errors.stage && <p className="mt-1.5 text-[12px] text-danger">{errors.stage}</p>}
          </div>

          {/* Фотографии */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12.5px] font-medium text-ink">
                Фотографии <span className="text-danger">*</span>
              </span>
              <span className="text-[12px] text-muted tabular-nums">
                {attachments.length} / {MAX_PHOTOS}
              </span>
            </div>

            <label
              htmlFor="photo-upload"
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                'mt-1.5 flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition-colors duration-150',
                dragActive
                  ? 'border-forest bg-forest-soft/70'
                  : 'border-[#D5D1C7] bg-[#FBFAF7]',
                !dragActive && !busy && attachments.length < MAX_PHOTOS && 'cursor-pointer hover:border-[#BDB9AE] hover:bg-[#F8F6F1]',
                busy || attachments.length >= MAX_PHOTOS ? 'cursor-default' : '',
                errors.photos && !dragActive && 'border-danger/50 bg-danger-soft/30',
              )}
            >
              <span
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-xl border bg-white shadow-card transition-colors',
                  dragActive ? 'border-[#D3E0D8] text-forest' : 'border-line text-forest',
                )}
              >
                {processing ? (
                  <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
                ) : (
                  <ImagePlus size={20} aria-hidden="true" />
                )}
              </span>
              <span className="mt-3 text-[13.5px] font-medium leading-snug text-ink">
                {processing
                  ? 'Обрабатываем фотографии…'
                  : dragActive
                    ? 'Отпустите фото, чтобы добавить'
                    : attachments.length >= MAX_PHOTOS
                      ? 'Добавлены все 4 фото'
                      : 'Перетащите фото сюда или выберите на устройстве'}
              </span>
              <span className="mt-1.5 text-[12px] leading-relaxed text-muted">
                JPG, PNG или HEIC до 20 МБ · не больше 4 фото · можно выбрать несколько сразу
              </span>
              <input
                id="photo-upload"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                disabled={busy || attachments.length >= MAX_PHOTOS}
                onChange={handleInputChange}
              />
            </label>
            {errors.photos && <p className="mt-1.5 text-[12px] text-danger">{errors.photos}</p>}

            {(attachments.length > 0 || processing) && (
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {attachments.map((image, index) => (
                  <li key={`${index}-${image.fileName}`} className="min-w-0">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-[#E8E5DD]">
                      <img
                        src={image.dataUrl}
                        alt={image.fileName}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        disabled={busy}
                        aria-label={`Удалить фото «${image.fileName}»`}
                        className="focus-ring absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm transition-colors hover:bg-danger hover:text-white disabled:opacity-50"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                      <span className="absolute inset-x-1.5 bottom-1.5 inline-flex items-center rounded-md bg-white/95 px-1.5 py-1 text-[10px] font-medium leading-none text-ink shadow-sm">
                        <span className="truncate">
                          {index + 1} · {image.fileName}
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
                {processing && (
                  <li className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#D5D1C7] bg-[#FBFAF7] text-muted">
                    <LoaderCircle size={20} className="animate-spin text-forest" aria-hidden="true" />
                    <span className="text-[11.5px]">Сжимаем фото…</span>
                  </li>
                )}
              </ul>
            )}
          </div>

          {/* Комментарий */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="report-comment" className="text-[12.5px] font-medium text-ink">
                Комментарий к работам <span className="text-danger">*</span>
              </label>
              <span className="text-[12px] text-muted tabular-nums">
                {comment.length} / {MAX_COMMENT_LENGTH}
              </span>
            </div>
            <textarea
              id="report-comment"
              ref={commentRef}
              rows={4}
              maxLength={MAX_COMMENT_LENGTH}
              value={comment}
              disabled={submitting}
              onChange={(event) => {
                setComment(event.target.value);
                if (errors.comment) setErrors((prev) => ({ ...prev, comment: undefined }));
              }}
              placeholder="Что сделано, какие материалы использованы, на что обратить внимание прорабу..."
              className={cn(
                'input-base mt-1.5 resize-none leading-relaxed',
                errors.comment &&
                  'border-danger/60 focus:border-danger/60 focus:ring-danger/15',
              )}
            />
            {errors.comment && <p className="mt-1.5 text-[12px] text-danger">{errors.comment}</p>}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-line bg-[#FBFAF7] p-3.5">
            <Info size={15} className="mt-0.5 shrink-0 text-[#8B8A83]" aria-hidden="true" />
            <p className="text-[12.5px] leading-relaxed text-[#5F5F59]">
              После отправки фото появятся в галерее клиента, а задача «Сделать фотоотчёт»
              автоматически отметится выполненной.
            </p>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] leading-relaxed text-muted">
              Фото сжимаются в браузере — отчёт сохранится даже после перезагрузки страницы.
            </p>
            <Button
              type="submit"
              loading={submitting}
              disabled={processing}
              className="sm:min-w-[210px]"
            >
              {submitting ? 'Отправляем…' : 'Отправить фотоотчёт'}
              {!submitting && <Send size={15} aria-hidden="true" />}
            </Button>
          </div>
        </form>

        {/* Боковая колонка */}
        <aside className="min-w-0 space-y-5">
          <section className="card p-5" aria-label="Последние отправленные фотоотчёты">
            <SectionHeading
              title="Последние отправленные"
              subtitle={`${storePhotos.length} фото на объекте`}
            />

            {recentPhotos.length === 0 ? (
              <EmptyState
                compact
                icon={Camera}
                title="Фотоотчётов пока нет"
                description="Загрузите первый фотоотчёт в форме слева — он появится здесь и в галерее клиента."
              />
            ) : (
              <ul className="mt-4 space-y-2.5">
                {recentPhotos.map((photo) => {
                  const stage = stageMap.get(photo.stageId);
                  return (
                    <li key={photo.id}>
                      <button
                        type="button"
                        onClick={() => setActivePhotoId(photo.id)}
                        aria-label={`Открыть фото: ${photo.workTitle ?? stage?.title ?? 'фотоотчёт'}`}
                        className="focus-ring group flex w-full items-start gap-3 rounded-xl border border-line bg-white p-2.5 text-left transition-colors hover:border-[#D2CEC3] hover:bg-[#FBFAF7]"
                      >
                        <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#E8E5DD]">
                          <img
                            src={photo.url}
                            alt={photo.comment}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="line-clamp-1 text-[13px] font-medium text-ink">
                              {photo.workTitle ?? stage?.title ?? 'Фотоотчёт'}
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-[11px] text-muted tabular-nums">
                              {formatEventTime(photo.createdAt)}
                            </span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-muted">
                            {photo.comment}
                          </span>
                          <span className="mt-1 block truncate text-[11px] text-[#9B9A92]">
                            {stage?.title ?? 'Фотоотчёт'} · {photo.author}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card p-5" aria-label="Советы по фотоотчёту">
            <SectionHeading title="Чтобы фото приняли с первого раза" />
            <ul className="mt-3.5 space-y-2.5">
              {TIPS.map((tip) => (
                <li key={tip} className="flex gap-2.5 text-[12.5px] leading-relaxed text-[#4E4F4A]">
                  <Check size={14} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <PhotoViewer
        photos={sortedPhotos}
        initialPhotoId={activePhotoId}
        onClose={() => setActivePhotoId(null)}
      />
    </>
  );
}
