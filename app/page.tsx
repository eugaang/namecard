'use client';

import { useState, useEffect, useMemo } from 'react';
import { NameCard, SortField, SortOrder } from '@/types/namecard';
import NameCardList from '@/components/NameCardList';
import SearchBar from '@/components/SearchBar';
import SortControls from '@/components/SortControls';
import NameCardForm from '@/components/NameCardForm';
import StorageInfo from '@/components/StorageInfo';
import { getNameCards, addNameCard, updateNameCard, deleteNameCard } from '@/utils/storage';

export default function Home() {
  const [nameCards, setNameCards] = useState<NameCard[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<NameCard | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load name cards from Supabase on mount
  useEffect(() => {
    const loadCards = async () => {
      setIsLoading(true);
      const cards = await getNameCards();
      setNameCards(cards);
      setIsLoading(false);
    };
    loadCards();
  }, []);

  // Filter and sort name cards
  const filteredAndSortedCards = useMemo(() => {
    let filtered = nameCards.filter((card) => {
      const query = searchQuery.toLowerCase();
      return (
        card.name.toLowerCase().includes(query) ||
        card.company.toLowerCase().includes(query) ||
        (card.phone && card.phone.includes(query)) ||
        (card.email && card.email.toLowerCase().includes(query))
      );
    });

    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [nameCards, searchQuery, sortField, sortOrder]);

  const handleSave = async (card: Omit<NameCard, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingCard) {
      // Update existing card
      const updated = await updateNameCard(editingCard.id, card);
      if (updated) {
        setNameCards((prev) =>
          prev.map((c) => (c.id === editingCard.id ? updated : c))
        );
        setIsFormOpen(false);
        setEditingCard(null);
      }
    } else {
      // Create new card
      const newCard = await addNameCard(card);
      if (newCard) {
        setNameCards((prev) => [newCard, ...prev]);
        setIsFormOpen(false);
        setEditingCard(null);
      }
    }
  };

  const handleEdit = (card: NameCard) => {
    setEditingCard(card);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('이 명함을 삭제하시겠습니까?')) {
      const success = await deleteNameCard(id);
      if (success) {
        setNameCards((prev) => prev.filter((card) => card.id !== id));
      }
    }
  };

  const handleAddNew = () => {
    setEditingCard(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingCard(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📇 명함 관리</h1>
          <p className="text-gray-600">명함을 등록하고 관리하세요</p>
        </div>

        {/* Storage Info */}
        <StorageInfo />

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <SearchBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            </div>
            <button
              onClick={handleAddNew}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-md hover:shadow-lg"
            >
              + 명함 추가
            </button>
          </div>
          <SortControls
            sortField={sortField}
            sortOrder={sortOrder}
            onSortFieldChange={setSortField}
            onSortOrderChange={setSortOrder}
          />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4 animate-pulse">📇</div>
            <p className="text-gray-500">명함을 불러오는 중...</p>
          </div>
        )}

        {/* Name Card List */}
        {!isLoading && (
          <NameCardList
            nameCards={filteredAndSortedCards}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Empty State */}
        {!isLoading && filteredAndSortedCards.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-500 text-lg">
              {searchQuery
                ? '검색 결과가 없습니다.'
                : '등록된 명함이 없습니다. 명함을 추가해보세요!'}
            </p>
          </div>
        )}

        {/* Form Modal */}
        {isFormOpen && (
          <NameCardForm
            card={editingCard}
            existingCards={nameCards}
            onSave={handleSave}
            onClose={handleCloseForm}
          />
        )}
      </div>
    </main>
  );
}
