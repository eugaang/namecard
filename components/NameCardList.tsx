import { NameCard } from '@/types/namecard';
import NameCardItem from './NameCardItem';

interface NameCardListProps {
  nameCards: NameCard[];
  onEdit: (card: NameCard) => void;
  onDelete: (id: string) => void;
}

export default function NameCardList({
  nameCards,
  onEdit,
  onDelete,
}: NameCardListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {nameCards.map((card) => (
        <NameCardItem
          key={card.id}
          card={card}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

