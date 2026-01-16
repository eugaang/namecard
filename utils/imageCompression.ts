/**
 * 이미지를 압축하여 base64 문자열로 반환합니다.
 * @param file 압축할 이미지 파일
 * @param maxWidth 최대 너비 (기본값: 800px)
 * @param quality 압축 품질 (0-1, 기본값: 0.8)
 * @returns Promise<string> base64 인코딩된 이미지 문자열
 */
export function compressImage(
  file: File,
  maxWidth: number = 800,
  quality: number = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Canvas 생성
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Canvas context를 가져올 수 없습니다.'));
          return;
        }

        // 비율을 유지하면서 크기 조정
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        // 이미지 그리기
        ctx.drawImage(img, 0, 0, width, height);

        // 압축된 이미지를 base64로 변환
        try {
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedBase64);
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('이미지를 로드할 수 없습니다.'));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('파일을 읽을 수 없습니다.'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * base64 문자열의 크기를 바이트 단위로 계산합니다.
 * @param base64String base64 문자열
 * @returns 바이트 크기
 */
export function getBase64Size(base64String: string): number {
  if (!base64String) return 0;
  
  // base64는 약 4/3 비율로 인코딩됨
  const padding = (base64String.match(/=/g) || []).length;
  return (base64String.length * 0.75) - padding;
}

/**
 * 바이트를 읽기 쉬운 형식으로 변환합니다.
 * @param bytes 바이트 크기
 * @returns 읽기 쉬운 문자열 (예: "2.5 MB")
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}


