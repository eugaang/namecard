import { NameCard } from '@/types/namecard';

const STORAGE_KEY = 'namecard-data';

export function getNameCards(): NameCard[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load name cards:', error);
    return [];
  }
}

export function saveNameCards(cards: NameCard[]): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const jsonString = JSON.stringify(cards);
    localStorage.setItem(STORAGE_KEY, jsonString);
    return true;
  } catch (error) {
    console.error('Failed to save name cards:', error);
    
    // LocalStorage 용량 초과 에러 체크
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      alert(
        '저장 공간이 부족합니다.\n' +
        '이미지가 너무 많거나 크기가 큽니다.\n' +
        '일부 명함을 삭제하거나 이미지 크기를 줄여주세요.'
      );
    } else {
      alert('명함 저장에 실패했습니다.\n브라우저 콘솔을 확인해주세요.');
    }
    
    return false;
  }
}

/**
 * LocalStorage의 사용량을 확인합니다.
 */
export function getStorageInfo(): { used: number; total: number; percentage: number } {
  if (typeof window === 'undefined') {
    return { used: 0, total: 0, percentage: 0 };
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY) || '';
    const used = new Blob([data]).size;
    // 대부분의 브라우저는 5-10MB 제한 (보수적으로 5MB로 계산)
    const total = 5 * 1024 * 1024;
    const percentage = (used / total) * 100;

    return { used, total, percentage };
  } catch (error) {
    console.error('Failed to get storage info:', error);
    return { used: 0, total: 0, percentage: 0 };
  }
}

