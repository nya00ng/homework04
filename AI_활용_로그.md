# AI 활용 로그

## 1. 프로젝트 목표
- 엑셀처럼 보이는 셀 그리드 웹앱 구현
- 셀 입력, 선택 셀 표시, 데이터 구조화, Excel Export 기능 구현

## 2. AI에게 요청한 주요 프롬프트 요약
- PRD/SRS/TRD 수준의 요구사항 정리 요청
- `index.html` / `style.css` / `app.js` 파일 분리 구현 요청
- 셀 그리드 렌더링 및 CSS Grid 레이아웃 요청
- 셀 클릭 시 좌표 표시(`Cell: A1`) 요청
- 선택된 셀의 행/열 헤더 하이라이트 요청
- 셀 데이터를 2차원 배열(`sheetData`)으로 저장 요청
- SheetJS를 이용한 Excel(.xlsx) Export 기능 요청
- 행/열 추가 및 삭제(동적 열 이름 포함) 기능 요청
- localStorage를 이용한 자동 저장/로드 요청
- 디자인 고도화(카드 레이아웃, 버튼 스타일 등) 요청
- 최종 코드 점검 및 주석 보완 요청

## 3. AI가 생성한 코드에서 직접 검토한 부분
- 셀 클릭 시 상단에 정확한 좌표(A1, C1 등)가 표시되는지 확인
- 입력된 값이 `sheetData` 2차원 배열에 즉시 반영되는지 확인
- 선택된 행/열 헤더에 `active-header`가 정확히 적용되는지 확인
- `Excel Export` 기능이 `columns` + `sheetData`를 기반으로 파일을 생성하는지 확인
- 새로고침 후 `localStorage`에 저장된 데이터가 복원되는지 확인

## 4. 수정하거나 보완한 내용
- 선택된 셀 스타일 개선 (테두리/배경/핸들 크기 조정)
- 행/열 추가·삭제 로직 분리 및 선택 초기화 처리 추가
- `localStorage` 저장 구조 정리 (`{ columns, sheetData }` 형태)
- 초보자용 설명을 포함한 `README.md` 작성
- 엔터키로 다음 행으로 이동하는 키보드 네비게이션 추가

## 5. 배운 점
- UI(표)와 내부 데이터(`sheetData`)를 명확히 분리하면 기능 확장이 쉬움
- 큰 기능을 한 번에 요청하기보다 단계별로 구현·검증하는 것이 안정적임
- AI가 생성한 코드는 출발점으로, 수동 검토·테스트·수정 과정이 반드시 필요함
- PRD/SRS 수준으로 요구사항을 정리하면 구현 프롬프트가 더 명확해짐

## 6. 최근 업데이트 (CSV Import 기능 추가)

### 요청사항
- Google Sheets에서 Import 가능하도록 CSV Import 기능 추가 요청

### 구현 사항
1. **CSV Import 기능 추가**
   - 숨겨진 `<input type="file">` 요소로 파일 선택 UI 구현
   - "CSV Import" 버튼으로 파일 업로드 트리거
   - FileReader API로 CSV 파일 읽기
   - SheetJS의 `sheet_to_json` 사용하여 CSV 파싱
   - 첫 행을 컬럼명(A, B, C...)으로 인식, 나머지를 데이터로 로드
   - 임포트 후 `localStorage` 자동 저장

2. **CSV Export 기능 제거**
   - 불필요한 중복 기능이므로 "CSV Export" 버튼 및 이벤트 핸들러 제거
   - HTML, app.js, style.css에서 완전히 제거

### 파일 수정 내역
- `index.html`: CSV Import 버튼 및 숨겨진 input 요소 추가
- `app.js`: 
  - `csvImportBtn`, `csvImportInput` DOM 요소 참조 추가
  - CSV Import 클릭 핸들러 (파일 선택 창 열기)
  - FileReader 기반 파일 읽기 및 파싱 로직
  - CSV Export 기능 삭제
- `style.css`: CSV Import 버튼 스타일 추가

### 테스트 확인
- CSV 파일 업로드 시 데이터 정상 로드 확인
- 임포트된 데이터가 localStorage에 저장되는지 확인
- 같은 파일 재선택 가능 여부 확인 (input value 초기화)

---

위 로그는 제출용 문서에 삽입하기 쉬운 형태로 정리했습니다.

---

## 7. 최근 수정 사항 (CSV Import를 Excel Import로 변경)

### 요청사항
- 기존 CSV Import가 정상적으로 동작하지 않아, CSV 대신 Excel 파일을 직접 Import할 수 있도록 변경 요청
- `.xlsx`, `.xls` 파일을 선택해서 현재 시트에 불러오는 방식으로 수정

### 구현 사항
1. **HTML 파일 업로드 요소 변경**
   - `csvImportInput`을 `excelImportInput`으로 변경
   - 파일 선택 허용 확장자를 `.csv`에서 `.xlsx,.xls`로 변경
   - 버튼 문구를 `CSV Import`에서 `Excel Import`로 변경

2. **JavaScript Import 로직 변경**
   - `csvImportBtn`, `csvImportInput` 참조를 `excelImportBtn`, `excelImportInput`으로 변경
   - `FileReader.readAsText()` 대신 `FileReader.readAsArrayBuffer()` 사용
   - `XLSX.read(data, { type: 'array' })`로 Excel 파일을 읽도록 변경
   - `sheet_to_json(ws, { header: 1, defval: '' })` 옵션을 사용해 빈 셀도 빈 문자열로 유지
   - 첫 번째 행은 열 이름으로 사용하고, 나머지 행은 시트 데이터로 반영
   - Excel 파일 Import 성공/실패 안내 문구로 alert 메시지 수정

3. **CSS 선택자 변경**
   - `#csvImportBtn` 스타일 선택자를 `#excelImportBtn`으로 변경

### 수정 파일
- `index.html`
- `app.js`
- `style.css`
- `AI_활용_로그.md`

### 검증
- `rg`로 실행 파일 내 CSV Import 관련 참조가 남아 있지 않은지 확인
- `node --check app.js`로 JavaScript 문법 오류가 없는지 확인
