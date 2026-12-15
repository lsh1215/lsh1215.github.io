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

목록에 표시할 `title`과 별개로 본문에 긴 제목을 쓰려면 YAML에 `headline`을 추가한다. `figure: rdb`는 글의 강조색을 정한다.

`import LessonDiagram from '@/visualizations/LessonDiagram.jsx';`를 선언하고 해당 문단 아래에 `<LessonDiagram client:visible name="rdb" tab={1} />`처럼 넣는다. `tab`은 `src/visualizations/scenes/` 모듈의 0부터 시작하는 장면 번호다. 첫 그림은 `#figure`, 본문 시작은 `#notes`로 연결된다. 추가 조작은 `<details>`에 둘 수 있다.
