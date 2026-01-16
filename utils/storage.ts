import { NameCard } from '@/types/namecard';
import { supabase } from './supabase';

// Supabase 테이블의 row 타입
interface NameCardRow {
  id: string;
  name: string;
  company: string;
  phone: string | null;
  email: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

// DB row를 앱의 NameCard 타입으로 변환
function rowToNameCard(row: NameCardRow): NameCard {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    phone: row.phone || undefined,
    email: row.email || undefined,
    imageUrl: row.image_url || '',
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
  };
}

// 모든 명함 조회
export async function getNameCards(): Promise<NameCard[]> {
  try {
    const { data, error } = await supabase
      .from('namecards')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to load name cards:', error);
      return [];
    }

    return (data || []).map(rowToNameCard);
  } catch (error) {
    console.error('Failed to load name cards:', error);
    return [];
  }
}

// 명함 추가
export async function addNameCard(
  card: Omit<NameCard, 'id' | 'createdAt' | 'updatedAt'>
): Promise<NameCard | null> {
  try {
    const { data, error } = await supabase
      .from('namecards')
      .insert({
        name: card.name,
        company: card.company,
        phone: card.phone || null,
        email: card.email || null,
        image_url: card.imageUrl || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to add name card:', error);
      alert('명함 저장에 실패했습니다.');
      return null;
    }

    return rowToNameCard(data);
  } catch (error) {
    console.error('Failed to add name card:', error);
    alert('명함 저장에 실패했습니다.');
    return null;
  }
}

// 명함 수정
export async function updateNameCard(
  id: string,
  card: Omit<NameCard, 'id' | 'createdAt' | 'updatedAt'>
): Promise<NameCard | null> {
  try {
    const { data, error } = await supabase
      .from('namecards')
      .update({
        name: card.name,
        company: card.company,
        phone: card.phone || null,
        email: card.email || null,
        image_url: card.imageUrl || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Failed to update name card:', error);
      alert('명함 수정에 실패했습니다.');
      return null;
    }

    return rowToNameCard(data);
  } catch (error) {
    console.error('Failed to update name card:', error);
    alert('명함 수정에 실패했습니다.');
    return null;
  }
}

// 명함 삭제
export async function deleteNameCard(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('namecards')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Failed to delete name card:', error);
      alert('명함 삭제에 실패했습니다.');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to delete name card:', error);
    alert('명함 삭제에 실패했습니다.');
    return false;
  }
}

// 저장소 정보 (Supabase는 용량 제한이 넉넉하므로 간단히 표시)
export function getStorageInfo(): { used: number; total: number; percentage: number } {
  // Supabase 무료 플랜: 500MB 데이터베이스
  return { used: 0, total: 500 * 1024 * 1024, percentage: 0 };
}
