import { Camera } from 'lucide-react';
import { useState } from 'react';
import { Header } from '../../components/layout/Header';
import { PhotoGallery } from '../../components/PhotoGallery';
import { PhotoViewer } from '../../components/PhotoViewer';
import { useAppStore } from '../../store/useAppStore';
import { pluralize } from '../../utils/format';

export function PhotosPage() {
  const photos = useAppStore((state) => state.photos);
  const stages = useAppStore((state) => state.stages);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);

  const stagesWithPhotos = stages.filter((stage) =>
    photos.some((photo) => photo.stageId === stage.id),
  ).length;

  const sortedPhotos = [...photos].sort(
    (a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime(),
  );

  return (
    <>
      <Header
        eyebrow="Фотоотчёты"
        title="Фотоотчёты с объекта"
        subtitle="Реальные снимки каждого этапа: что сделано, когда и кем. Новые фото появляются здесь сразу после загрузки мастером."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-[12.5px] text-[#5F5F59] shadow-card">
            <Camera size={15} className="text-forest" aria-hidden="true" />
            {photos.length} фото · {stagesWithPhotos}{' '}
            {pluralize(stagesWithPhotos, ['этап', 'этапа', 'этапов'])}
          </span>
        }
      />

      <PhotoGallery
        photos={photos}
        stages={stages}
        onOpen={(photo) => setActivePhotoId(photo.id)}
      />

      <PhotoViewer
        photos={sortedPhotos}
        initialPhotoId={activePhotoId}
        onClose={() => setActivePhotoId(null)}
      />
    </>
  );
}
