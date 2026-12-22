export interface PreparedImage {
  fileName: string;
  dataUrl: string;
}

const MAX_SOURCE_SIZE = 20 * 1024 * 1024;

/**
 * Сжимает изображение в браузере, чтобы демо-данные комфортно помещались в LocalStorage.
 */
export async function prepareImageFile(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`Файл «${file.name}» не является изображением`);
  }
  if (file.size > MAX_SOURCE_SIZE) {
    throw new Error(`Файл «${file.name}» больше 20 МБ`);
  }

  const dataUrl = await compressImage(file, 1400, 0.8);
  return { fileName: file.name, dataUrl };
}

function compressImage(file: File, maxSide: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      try {
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) {
          throw new Error('Браузер не поддерживает обработку изображений');
        }
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Не удалось обработать изображение'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Не удалось прочитать файл «${file.name}»`));
    };

    image.src = objectUrl;
  });
}
