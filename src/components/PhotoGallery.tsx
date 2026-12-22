import { Images, Maximize2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Photo, Stage } from '../types';
import { cn, dateKeyMoscow, formatDayHeading } from '../utils/format';
import { EmptyState } from './ui/EmptyState';
import { FilterChips, type FilterOption } from './ui/FilterChips';

interface PhotoGalleryProps {
  photos: Photo[];
  stages: Stage[];
  onOpen: (photo: Photo) => void;
}

interface PhotoGroup {
  key: string;
  photos: Photo[];
}

export function PhotoGallery({ photos, stages, onOpen }: PhotoGalleryProps) {
  const [stageFilter, setStageFilter] = useState('all');

  const stageMap = useMemo(() => new Map(stages.map((stage) => [stage.id, stage])), [stages]);

  const stagesWithPhotos = useMemo(
    () =>
      stages
        .filter((stage) => photos.some((photo) => photo.stageId === stage.id))
        .sort((a, b) => a.order - b.order),
    [photos, stages],
  );

  useEffect(() => {
    if (stageFilter !== 'all' && !stagesWithPhotos.some((stage) => stage.id === stageFilter)) {
      setStageFilter('all');
    }
  }, [stageFilter, stagesWithPhotos]);

  const filteredPhotos = useMemo(() => {
    const scoped =
      stageFilter === 'all' ? photos : photos.filter((photo) => photo.stageId === stageFilter);
    return [...scoped].sort(
      (a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime(),
    );
  }, [photos, stageFilter]);

  const groups = useMemo(() => {
    const result: PhotoGroup[] = [];
    for (const photo of filteredPhotos) {
      const key = dateKeyMoscow(photo.takenAt);
      const last = result[result.length - 1];
      if (last && last.key === key) {
        last.photos.push(photo);
      } else {
        result.push({ key, photos: [photo] });
      }
    }
    return result;
  }, [filteredPhotos]);

  const filterOptions: Array<FilterOption<string>> = [
    { value: 'all', label: 'Все этапы', count: photos.length },
    ...stagesWithPhotos.map((stage) => ({
      value: stage.id,
      label: stage.title,
      count: photos.filter((photo) => photo.stageId === stage.id).length,
    })),
  ];

  return (
    <div>
      <FilterChips
        options={filterOptions}
        value={stageFilter}
        onChange={setStageFilter}
        ariaLabel="Фильтр фотографий по этапам ремонта"
        className="mb-6"
      />

      {groups.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Images}
            title="Фотографий пока нет"
            description="Как только мастер загрузит первый фотоотчёт, снимки появятся здесь и будут сгруппированы по датам."
          />
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map((group) => {
            const firstPhoto = group.photos[0];
            const stageTitles = Array.from(
              new Set(
                group.photos.map(
                  (photo) => stageMap.get(photo.stageId)?.title ?? 'Фотоотчёт',
                ),
              ),
            );

            return (
              <section key={group.key} aria-label={`Фотоотчёты за ${formatDayHeading(firstPhoto.takenAt)}`}>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                      {formatDayHeading(firstPhoto.takenAt)}
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-muted">{stageTitles.join(' · ')}</p>
                  </div>
                  <span className="shrink-0 pb-0.5 text-[12px] text-muted">
                    {group.photos.length} фото
                  </span>
                </div>

                <div className="grid auto-rows-[128px] grid-cols-2 gap-2.5 sm:auto-rows-[148px] sm:gap-3 lg:grid-cols-4 xl:auto-rows-[165px]">
                  {group.photos.map((photo, index) => {
                    const stage = stageMap.get(photo.stageId);
                    const label = photo.workTitle ?? stage?.title ?? 'Фотоотчёт';
                    const gridSpan =
                      group.photos.length >= 3
                        ? index === 0
                          ? 'col-span-2 row-span-2'
                          : 'col-span-1'
                        : group.photos.length === 2
                          ? 'col-span-1 lg:col-span-2'
                          : 'col-span-2 row-span-2 lg:col-span-2';

                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => onOpen(photo)}
                        aria-label={`Открыть фото: ${label}`}
                        className={cn(
                          'group relative overflow-hidden rounded-xl border border-line/70 bg-[#E8E5DD] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
                          gridSpan,
                        )}
                      >
                        <img
                          src={photo.url}
                          alt={photo.comment}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <span className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
                          <span className="inline-flex max-w-full items-center truncate rounded-md bg-white px-2 py-1 text-[10.5px] font-medium leading-none text-ink shadow-sm">
                            <span className="truncate">{label}</span>
                          </span>
                        </span>
                        <span className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 translate-y-0.5 items-center justify-center rounded-md bg-white text-ink opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                          <Maximize2 size={13} aria-hidden="true" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
