# 학습 사이트 작업 규칙

- 주제 소개는 `src/content/<topic>/index.mdx`, 개별 노트는 같은 폴더의 `<slug>.mdx`에 작성한다. 폴더명과 파일명은 영문 소문자와 하이픈을 쓴다.
- 앞머리 YAML의 `title`은 필수다. `description`은 목록 설명, `order`는 오름차순 정렬에 쓴다. 제목과 목차는 자동으로 표시된다.
- 기존 학습물과 시각화는 사용자가 요청한 범위만 편집한다. 공통 UI는 `src/components/`, 학습용 시각화는 `src/visualizations/`에 둔다.
- 변경 후 `npm run check`와 `npm run build`를 실행하고 관련 경로와 조작을 확인한다.
