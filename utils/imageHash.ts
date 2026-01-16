/**
 * 이미지 유사도 비교를 위한 해시 유틸리티
 * pHash (perceptual hash) + 색상 히스토그램 조합
 */

/**
 * 이미지를 로드하여 HTMLImageElement로 반환
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * 이미지에서 pHash (perceptual hash) 계산
 * 8x8 그레이스케일로 축소 후 평균값 기준 비트 생성
 */
export async function computeImageHash(imageData: string): Promise<string> {
  const img = await loadImage(imageData);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');

  // 8x8로 축소
  const size = 8;
  canvas.width = size;
  canvas.height = size;

  ctx.drawImage(img, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;

  // 그레이스케일 값 계산
  const grays: number[] = [];
  for (let i = 0; i < pixels.length; i += 4) {
    const gray = pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
    grays.push(gray);
  }

  // 평균값 계산
  const avg = grays.reduce((a, b) => a + b, 0) / grays.length;

  // 평균보다 크면 1, 작으면 0
  let hash = '';
  for (const gray of grays) {
    hash += gray >= avg ? '1' : '0';
  }

  return hash;
}

/**
 * 이미지에서 주요 색상 추출 (RGB 히스토그램 기반)
 */
export async function extractDominantColors(imageData: string): Promise<number[]> {
  const img = await loadImage(imageData);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');

  // 32x32로 축소하여 색상 샘플링
  const size = 32;
  canvas.width = size;
  canvas.height = size;

  ctx.drawImage(img, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;

  // RGB 각각 8개 구간으로 나눠 히스토그램 생성 (8x8x8 = 512 bins)
  const bins = 8;
  const histogram = new Array(bins * bins * bins).fill(0);

  for (let i = 0; i < pixels.length; i += 4) {
    const r = Math.floor(pixels[i] / 32);
    const g = Math.floor(pixels[i + 1] / 32);
    const b = Math.floor(pixels[i + 2] / 32);
    const index = r * bins * bins + g * bins + b;
    histogram[index]++;
  }

  // 정규화
  const total = (size * size);
  return histogram.map((v) => v / total);
}

/**
 * 두 해시 간의 해밍 거리 계산 (다른 비트 수)
 */
export function hammingDistance(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) return Infinity;

  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) distance++;
  }
  return distance;
}

/**
 * 두 히스토그램 간의 코사인 유사도 계산
 */
export function cosineSimilarity(hist1: number[], hist2: number[]): number {
  if (hist1.length !== hist2.length) return 0;

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < hist1.length; i++) {
    dotProduct += hist1[i] * hist2[i];
    norm1 += hist1[i] * hist1[i];
    norm2 += hist2[i] * hist2[i];
  }

  const magnitude = Math.sqrt(norm1) * Math.sqrt(norm2);
  return magnitude === 0 ? 0 : dotProduct / magnitude;
}

/**
 * 두 이미지의 종합 유사도 계산 (0~1)
 * pHash 유사도와 색상 유사도를 조합
 */
export async function compareImages(
  imageData1: string,
  imageData2: string
): Promise<number> {
  try {
    // pHash 비교
    const [hash1, hash2] = await Promise.all([
      computeImageHash(imageData1),
      computeImageHash(imageData2),
    ]);
    const hashDistance = hammingDistance(hash1, hash2);
    const hashSimilarity = 1 - hashDistance / 64; // 64비트 해시

    // 색상 히스토그램 비교
    const [colors1, colors2] = await Promise.all([
      extractDominantColors(imageData1),
      extractDominantColors(imageData2),
    ]);
    const colorSimilarity = cosineSimilarity(colors1, colors2);

    // 가중 평균 (pHash 60%, 색상 40%)
    return hashSimilarity * 0.6 + colorSimilarity * 0.4;
  } catch (error) {
    console.error('이미지 비교 실패:', error);
    return 0;
  }
}

/**
 * 기존 명함 목록에서 가장 유사한 명함 찾기
 */
export async function findSimilarCard(
  newImageData: string,
  existingCards: { imageUrl: string; company: string }[],
  threshold: number = 0.7
): Promise<{ company: string; similarity: number } | null> {
  let bestMatch: { company: string; similarity: number } | null = null;

  for (const card of existingCards) {
    if (!card.imageUrl) continue;

    const similarity = await compareImages(newImageData, card.imageUrl);
    console.log(`회사 "${card.company}" 유사도: ${(similarity * 100).toFixed(1)}%`);

    if (similarity >= threshold) {
      if (!bestMatch || similarity > bestMatch.similarity) {
        bestMatch = { company: card.company, similarity };
      }
    }
  }

  return bestMatch;
}
