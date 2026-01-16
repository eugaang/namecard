import { NameCard } from '@/types/namecard';
import Image from 'next/image';

interface NameCardItemProps {
  card: NameCard;
  onEdit: (card: NameCard) => void;
  onDelete: (id: string) => void;
}

export default function NameCardItem({ card, onEdit, onDelete }: NameCardItemProps) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden group">
      {/* Image */}
      <div className="relative w-full aspect-[1.6/1] bg-gray-100">
        {card.imageUrl ? (
          <img
            src={card.imageUrl}
            alt={`${card.name}의 명함`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-1">{card.name}</h3>
        <p className="text-sm text-gray-600">{card.company}</p>
        {card.phone && (
          <a
            href={`tel:${card.phone}`}
            className="text-sm text-primary-600 hover:text-primary-700 hover:underline block"
          >
            {card.phone}
          </a>
        )}
        {card.email && (
          <a
            href={`mailto:${card.email}`}
            className="text-sm text-primary-600 hover:text-primary-700 hover:underline block"
          >
            {card.email}
          </a>
        )}
        <div className="mb-3" />

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(card)}
            className="flex-1 bg-primary-50 text-primary-700 hover:bg-primary-100 px-3 py-2 rounded-md text-sm font-medium transition-colors"
          >
            수정
          </button>
          <button
            onClick={() => onDelete(card.id)}
            className="flex-1 bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-md text-sm font-medium transition-colors"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}


