# lsh1215.github.io

Astro, MDX, React, TypeScript로 구성한 학습 노트 사이트.

## 로컬 실행

Node 버전은 `.nvmrc`를 기준으로 한다. 저장소 루트에서 `nvm use`, `npm ci`, `npm run dev` 순서로 실행한다.

## 노트 추가

`src/content/kafka/index.mdx`는 `/kafka/`에, 같은 폴더의 `consumer-group.mdx`는 `/kafka/consumer-group/`에 표시된다. 주제 및 학습 목록은 빌드할 때 자동으로 생성한다.

```mdx
---
title: Consumer Group
order: 1
---
```

## 빌드

`npm run check`로 타입을 검사한다. `npm run build`로 만든 `dist/`를 `npm run preview`로 확인한다.

GitHub Pages는 `main` 브랜치의 루트를 공개한다. 배포 전 `npm run pages`를 실행하면 사이트를 빌드하고 `dist/` 안의 파일을 저장소 루트로 복사한다. 소스와 함께 루트의 HTML, `_astro/`, 정적 파일도 커밋해서 푸시한다. 삭제한 페이지와 이전 빌드의 해시 파일은 자동으로 지워지지 않는다.

`public/`의 기존 서비스 워커 파일들은 이전 블로그의 캐시를 정리하기 위해 같은 URL로 제공한다.

## 자료구조 그림 연결

노트의 YAML에 `figure: rdb`처럼 그림 이름을 지정한다. `src/visualizations/scenes/`의 주제 모듈은 개념별 예시와 조작 상태에 따른 도형, 설명, 다음 질문을 함께 만든다. 새 모듈을 추가하면 같은 폴더의 `index.js`에 등록한다.

`LessonDiagram.jsx`가 사이트 본문에 SVG와 조작부를 렌더링한다. 심화 노트는 `#notes` 또는 기존 본문 제목 링크로 바로 열 수 있다.
