import Tesseract from 'tesseract.js';

export interface ParsedBusinessCard {
  phone?: string;
  email?: string;
}

/**
 * 이미지에서 텍스트를 추출합니다.
 */
export async function extractTextFromImage(imageData: string): Promise<string> {
  const result = await Tesseract.recognize(imageData, 'kor+eng', {
    logger: (m) => {
      if (m.status === 'recognizing text') {
        console.log(`OCR 진행률: ${Math.round(m.progress * 100)}%`);
      }
    },
  });

  return result.data.text;
}

/**
 * 추출된 텍스트에서 전화번호와 이메일을 파싱합니다.
 */
export function parseBusinessCardText(text: string): ParsedBusinessCard {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const result: ParsedBusinessCard = {};

  // 이메일 추출
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
  for (const line of lines) {
    const emailMatch = line.match(emailRegex);
    if (emailMatch) {
      result.email = emailMatch[0];
      break;
    }
  }

  // 전화번호 추출
  const phoneRegex = /\d{2,3}[-.\s]?\d{3,4}[-.\s]?\d{4}/;
  for (const line of lines) {
    const phoneMatch = line.match(phoneRegex);
    if (phoneMatch) {
      result.phone = phoneMatch[0].replace(/[.\s]/g, '-');
      break;
    }
  }

  return result;
}

/**
 * 이미지에서 명함 정보(전화번호, 이메일)를 추출합니다.
 */
export async function extractBusinessCardInfo(
  imageData: string
): Promise<ParsedBusinessCard> {
  const text = await extractTextFromImage(imageData);
  console.log('OCR 추출 텍스트:', text);
  return parseBusinessCardText(text);
}
