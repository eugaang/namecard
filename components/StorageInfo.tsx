'use client';

import { useEffect, useState } from 'react';
import { getStorageInfo } from '@/utils/storage';
import { formatBytes } from '@/utils/imageCompression';

export default function StorageInfo() {
  const [storageInfo, setStorageInfo] = useState({ used: 0, total: 0, percentage: 0 });

  useEffect(() => {
    const updateInfo = () => {
      const info = getStorageInfo();
      setStorageInfo(info);
    };

    updateInfo();
    
    // 주기적으로 업데이트 (5초마다)
    const interval = setInterval(updateInfo, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const getColorClass = () => {
    if (storageInfo.percentage < 50) return 'bg-green-500';
    if (storageInfo.percentage < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getTextColorClass = () => {
    if (storageInfo.percentage < 50) return 'text-green-700';
    if (storageInfo.percentage < 80) return 'text-yellow-700';
    return 'text-red-700';
  };

  if (storageInfo.used === 0) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">저장 공간</span>
        <span className={`text-sm font-semibold ${getTextColorClass()}`}>
          {storageInfo.percentage.toFixed(1)}%
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
        <div
          className={`h-2.5 rounded-full transition-all duration-300 ${getColorClass()}`}
          style={{ width: `${Math.min(storageInfo.percentage, 100)}%` }}
        />
      </div>
      
      <div className="flex justify-between text-xs text-gray-500">
        <span>{formatBytes(storageInfo.used)} 사용 중</span>
        <span>최대 {formatBytes(storageInfo.total)}</span>
      </div>
      
      {storageInfo.percentage > 80 && (
        <p className="text-xs text-red-600 mt-2">
          ⚠️ 저장 공간이 부족합니다. 일부 명함을 삭제해주세요.
        </p>
      )}
    </div>
  );
}


