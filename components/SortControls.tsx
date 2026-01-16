import { SortField, SortOrder } from '@/types/namecard';

interface SortControlsProps {
  sortField: SortField;
  sortOrder: SortOrder;
  onSortFieldChange: (field: SortField) => void;
  onSortOrderChange: (order: SortOrder) => void;
}

export default function SortControls({
  sortField,
  sortOrder,
  onSortFieldChange,
  onSortOrderChange,
}: SortControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium text-gray-700">정렬:</span>
      
      <div className="flex gap-2">
        <button
          onClick={() => onSortFieldChange('name')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            sortField === 'name'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          이름
        </button>
        <button
          onClick={() => onSortFieldChange('company')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            sortField === 'company'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          회사
        </button>
        <button
          onClick={() => onSortFieldChange('createdAt')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            sortField === 'createdAt'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          등록일
        </button>
      </div>

      <button
        onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
        className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center gap-2"
      >
        {sortOrder === 'asc' ? '↑ 오름차순' : '↓ 내림차순'}
      </button>
    </div>
  );
}


