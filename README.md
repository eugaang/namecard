# 명함 관리 시스템 (NameCard Manager)

명함을 촬영하고 OCR로 자동 인식하여 관리하는 PWA 웹 애플리케이션입니다.

## 주요 기능

- **카메라 촬영**: 모바일에서 직접 명함을 촬영하여 등록
- **이미지 크롭**: 촬영된 이미지를 원하는 영역만 잘라서 저장
- **OCR 자동 인식**: Tesseract.js를 사용하여 명함의 이름, 회사명 자동 추출 (한국어/영어 지원)
- **클라우드 동기화**: Supabase를 통한 데이터 저장 및 동기화
- **검색**: 이름 또는 회사명으로 실시간 검색
- **정렬**: 이름, 회사, 등록일 기준 오름차순/내림차순 정렬
- **PWA 지원**: 홈 화면에 추가하여 앱처럼 사용 가능
- **반응형 디자인**: 모바일, 태블릿, 데스크탑 모두 지원

## 기술 스택

- **Next.js 14**: React 기반 프레임워크 (App Router)
- **TypeScript**: 타입 안정성
- **Tailwind CSS**: 스타일링
- **Supabase**: 클라우드 데이터베이스 및 스토리지
- **Tesseract.js**: OCR 텍스트 인식
- **react-easy-crop**: 이미지 크롭 기능

## 시작하기

### 필요 사항

- Node.js 18.0 이상
- npm 또는 yarn
- Supabase 계정 (클라우드 저장 사용 시)

### 설치

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

### 환경 변수 설정

`.env.local` 파일을 생성하고 Supabase 정보를 입력하세요:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 프로젝트 구조

```
namecard/
├── app/                    # Next.js App Router
│   ├── page.tsx            # 메인 페이지
│   ├── layout.tsx          # 레이아웃
│   └── globals.css         # 전역 스타일
├── components/             # React 컴포넌트
│   ├── NameCardList.tsx    # 명함 목록
│   ├── NameCardItem.tsx    # 명함 카드
│   ├── NameCardForm.tsx    # 등록/수정 폼
│   ├── ImageCropper.tsx    # 이미지 크롭
│   ├── SearchBar.tsx       # 검색바
│   └── SortControls.tsx    # 정렬 컨트롤
├── types/                  # TypeScript 타입 정의
│   └── namecard.ts
├── utils/                  # 유틸리티 함수
│   ├── storage.ts          # 저장소 관리
│   ├── supabase.ts         # Supabase 클라이언트
│   ├── imageCompression.ts # 이미지 압축
│   └── ocr.ts              # OCR 처리
├── public/                 # 정적 파일 (PWA 아이콘, manifest)
└── *.traineddata           # OCR 학습 데이터 (한국어/영어)
```

## 사용 방법

1. **명함 추가**: "명함 추가" 버튼을 클릭
2. **이미지 촬영/업로드**: 카메라로 촬영하거나 파일 선택
3. **이미지 크롭**: 필요한 영역만 선택하여 자르기
4. **자동 OCR**: 명함 이미지에서 이름과 회사명 자동 추출
5. **저장**: 정보 확인 후 저장

## 스크립트

```bash
npm run dev      # 개발 서버 실행
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버 실행
npm run lint     # ESLint 실행
```

## 라이선스

MIT License
