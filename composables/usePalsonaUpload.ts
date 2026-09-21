import { useCardbugsAuth } from './useCardbugsAuth';

async function convertToPngBlob(input: Blob | string): Promise<Blob> {
  if (typeof input === 'string') {
    const res = await fetch(input);
    const blob = await res.blob();
    if (blob.type === 'image/png') return blob;
    return convertBlobToPng(blob);
  }
  if (input.type === 'image/png') {
    return input;
  }
  return convertBlobToPng(input);
}

function convertBlobToPng(blob: Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Canvas 2D context unavailable'));
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to convert image to PNG'));
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image for PNG conversion'));
    };
    img.src = url;
  });
}

export function usePalsonaUpload(communitySlug: string) {
  const { apiBase, token } = useCardbugsAuth();
  const uploadProgress = ref<number | null>(null);
  const uploading = ref(false);
  const error = ref<string | null>(null);

  async function upload(fileOrBlob: Blob | string, standard: boolean): Promise<any> {
    if (!token.value) {
      throw new Error('Must be logged in to upload');
    }

    uploading.value = true;
    uploadProgress.value = 0;
    error.value = null;

    try {
      const pngBlob = await convertToPngBlob(fileOrBlob);

      const formData = new FormData();
      formData.append('file', pngBlob, 'palsona.png');
      formData.append('config', new Blob([JSON.stringify({ standard })], { type: 'application/json' }), 'config.json');

      return await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${apiBase}/palsonas/${communitySlug}`);
        xhr.setRequestHeader('Authorization', `Bearer ${token.value}`);

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            uploadProgress.value = e.loaded / e.total;
          }
        };

        xhr.onload = () => {
          uploading.value = false;
          if (xhr.status >= 200 && xhr.status < 300) {
            uploadProgress.value = 1;
            try {
              resolve(JSON.parse(xhr.responseText));
            } catch {
              resolve(xhr.responseText);
            }
          } else {
            uploadProgress.value = null;
            const msg = xhr.responseText || `Upload failed with status ${xhr.status}`;
            error.value = msg;
            reject(new Error(msg));
          }
        };

        xhr.onerror = () => {
          uploading.value = false;
          uploadProgress.value = null;
          error.value = 'Network error during upload';
          reject(new Error(error.value));
        };

        xhr.send(formData);
      });
    } catch (e: any) {
      uploading.value = false;
      uploadProgress.value = null;
      error.value = e?.message || 'Upload failed';
      throw e;
    }
  }

  return {
    upload,
    uploadProgress,
    uploading,
    error
  };
}
