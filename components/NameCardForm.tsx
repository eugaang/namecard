'use client';

import { useState, useRef } from 'react';
import { NameCard } from '@/types/namecard';
import { compressImage, getBase64Size, formatBytes } from '@/utils/imageCompression';
import { extractBusinessCardInfo } from '@/utils/ocr';
import { findSimilarCard } from '@/utils/imageHash';
import ImageCropper from './ImageCropper';

interface NameCardFormProps {
  card: NameCard | null;
  existingCards: NameCard[];
  onSave: (card: Omit<NameCard, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

export default function NameCardForm({ card, existingCards, onSave, onClose }: NameCardFormProps) {
  const [name, setName] = useState(card?.name || '');
  const [company, setCompany] = useState(card?.company || '');
  const [phone, setPhone] = useState(card?.phone || '');
  const [email, setEmail] = useState(card?.email || '');
  const [imageUrl, setImageUrl] = useState(card?.imageUrl || '');
  const [imagePreview, setImagePreview] = useState<string>(card?.imageUrl || '');
  const [isCompressing, setIsCompressing] = useState(false);
  const [isExtractingOcr, setIsExtractingOcr] = useState(false);
  const [suggestedCompany, setSuggestedCompany] = useState<string | null>(null);
  const [duplicateCard, setDuplicateCard] = useState<NameCard | null>(null);
  const [cropperImage, setCropperImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // 전화번호로 중복 명함 찾기
  const findDuplicateByPhone = (phoneNumber: string): NameCard | null => {
    if (!phoneNumber) return null;
    const normalizedPhone = phoneNumber.replace(/[-.\s]/g, '');
    return existingCards.find((c) => {
      if (c.id === card?.id) return false; // 수정 중인 카드는 제외
      const existingPhone = c.phone?.replace(/[-.\s]/g, '');
      return existingPhone === normalizedPhone;
    }) || null;
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 파일을 base64로 읽어서 크로퍼 열기
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setCropperImage(result);
      };
      reader.readAsDataURL(file);

      // input 초기화 (같은 파일 다시 선택 가능하도록)
      e.target.value = '';
    }
  };

  const handleCropComplete = async (croppedImage: string) => {
    setCropperImage(null);
    setIsCompressing(true);

    try {
      // 크롭된 이미지를 Blob으로 변환 후 압축
      const response = await fetch(croppedImage);
      const blob = await response.blob();
      const file = new File([blob], 'cropped.jpg', { type: 'image/jpeg' });

      // 이미지 압축 (최대 800px, 품질 0.8)
      const compressedImage = await compressImage(file, 800, 0.8);
      const size = getBase64Size(compressedImage);

      console.log(`이미지 압축 완료: ${formatBytes(size)}`);

      // 압축 후에도 너무 크면 경고 (1MB 이상)
      if (size > 1024 * 1024) {
        const confirmUse = confirm(
          `압축된 이미지 크기가 ${formatBytes(size)}로 다소 큽니다.\n` +
          '저장 공간 문제가 발생할 수 있습니다.\n' +
          '그래도 사용하시겠습니까?'
        );

        if (!confirmUse) {
          setIsCompressing(false);
          return;
        }
      }

      setImageUrl(compressedImage);
      setImagePreview(compressedImage);

      // 정보 추출 시작
      setIsExtractingOcr(true);
      setSuggestedCompany(null);
      setDuplicateCard(null);

      try {
        // 1. OCR로 전화번호, 이메일 추출
        const extractedInfo = await extractBusinessCardInfo(compressedImage);
        console.log('OCR 추출 정보:', extractedInfo);

        if (extractedInfo.phone && !phone) {
          setPhone(extractedInfo.phone);
          // 중복 명함 체크
          const duplicate = findDuplicateByPhone(extractedInfo.phone);
          if (duplicate) {
            setDuplicateCard(duplicate);
          }
        }
        if (extractedInfo.email && !email) {
          setEmail(extractedInfo.email);
        }

        // 2. 이미지 유사도 기반 회사명 추천
        const cardsToCompare = existingCards.filter((c) => c.id !== card?.id && c.imageUrl);
        if (cardsToCompare.length > 0 && !company) {
          const similarCard = await findSimilarCard(compressedImage, cardsToCompare, 0.7);
          if (similarCard) {
            console.log(`유사한 명함 발견: ${similarCard.company} (${(similarCard.similarity * 100).toFixed(1)}%)`);
            setSuggestedCompany(similarCard.company);
          }
        }
      } catch (error) {
        console.error('정보 추출 실패:', error);
      } finally {
        setIsExtractingOcr(false);
      }
    } catch (error) {
      console.error('이미지 처리 실패:', error);
      alert('이미지 처리에 실패했습니다.\n다른 이미지를 선택해주세요.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleCropCancel = () => {
    setCropperImage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('이름을 입력해주세요.');
      return;
    }
    
    if (!company.trim()) {
      alert('회사명을 입력해주세요.');
      return;
    }

    onSave({
      name: name.trim(),
      company: company.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      imageUrl,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">
            {card ? '명함 수정' : '명함 추가'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              명함 이미지
            </label>
            
            {imagePreview && (
              <div className="mb-4 relative w-full aspect-[1.6/1] bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={imagePreview}
                  alt="명함 미리보기"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isCompressing || isExtractingOcr}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                촬영
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isCompressing || isExtractingOcr}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                갤러리
              </button>
              {imagePreview && !isCompressing && !isExtractingOcr && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl('');
                    setImagePreview('');
                    setDuplicateCard(null);
                    setSuggestedCompany(null);
                  }}
                  className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  제거
                </button>
              )}
            </div>
            {isCompressing && (
              <p className="text-sm text-blue-600 mt-2">
                이미지를 최적화하고 있습니다...
              </p>
            )}
            {isExtractingOcr && (
              <p className="text-sm text-blue-600 mt-2">
                이미지에서 정보 추출 중...
              </p>
            )}
            <p className="text-xs text-gray-500 mt-2">
              * 전화번호/이메일 자동 추출, 유사 명함 기반 회사 추천
            </p>
            
            {/* 갤러리에서 선택 */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            {/* 카메라로 촬영 (모바일) */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          {/* Name Input */}
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              이름 *
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="홍길동"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          {/* Company Input */}
          <div className="mb-4">
            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
              회사 *
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                setSuggestedCompany(null);
              }}
              placeholder="(주)테크컴퍼니"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
            {suggestedCompany && !company && (
              <button
                type="button"
                onClick={() => {
                  setCompany(suggestedCompany);
                  setSuggestedCompany(null);
                }}
                className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                추천: &quot;{suggestedCompany}&quot; (기존 명함에서 유사한 이미지 발견)
              </button>
            )}
          </div>

          {/* Phone Input */}
          <div className="mb-4">
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              전화번호
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                const duplicate = findDuplicateByPhone(e.target.value);
                setDuplicateCard(duplicate);
              }}
              placeholder="010-1234-5678"
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                duplicateCard ? 'border-amber-500 bg-amber-50' : 'border-gray-300'
              }`}
            />
            {duplicateCard && (
              <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">이미 등록된 명함입니다</p>
                    <p className="mt-1">
                      {duplicateCard.name} ({duplicateCard.company})
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Email Input */}
          <div className="mb-6">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              이메일
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@company.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg font-semibold transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-3 rounded-lg font-semibold transition-colors"
            >
              {card ? '수정' : '추가'}
            </button>
          </div>
        </form>
      </div>

      {/* Image Cropper Modal */}
      {cropperImage && (
        <ImageCropper
          imageSrc={cropperImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  );
}

