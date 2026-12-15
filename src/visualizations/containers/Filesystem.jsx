import { useState } from 'react';
import { Canvas, Caption, Node, Route, Choices } from './Canvas';
import { resolvePath, overlay } from './model';

export function Root() {
  const [root, setRoot] = useState(0),
    [file, setFile] = useState(0),
    [loader, setLoader] = useState(0);
  const { path, missing, result } = resolvePath(root, file, loader);
  const dest = root ? 250 : 90;
  return (
    <Canvas
      title="프로세스의 루트에 따라 달라지는 파일 경로"
      height={254}
      controls={
        <>
          <Choices
            label="프로세스의 루트"
            options={['호스트 /', '/srv/box']}
            value={root}
            onChange={setRoot}
          />
          <Choices
            label="프로그램의 요청"
            options={['/etc/banner 읽기', '/bin/web 실행']}
            value={file}
            onChange={setFile}
          />
          {!!file && !!root && (
            <Choices
              label="새 루트 안의 동적 로더"
              options={['없음', '있음']}
              value={loader}
              onChange={setLoader}
            />
          )}
        </>
      }
      result={path + ' · ' + result}
      reason={
        missing
          ? '실행 파일은 있지만 커널이 열어야 할 /lib64/ld-linux-x86-64.so.2가 새 루트에 없습니다.'
          : file
            ? '프로그램과 로더를 모두 찾았습니다. 필요한 공유 라이브러리도 준비돼 있어 실행됩니다.'
            : root
              ? '같은 절대 경로를 요청해도 새 루트 밑의 파일이 열립니다. 호스트의 원본은 그대로 있습니다.'
              : '호스트의 /에서 etc와 banner를 차례로 찾습니다. 루트만 바꾸면 어느 파일이 열릴까요?'
      }
      note="Linux x86-64의 동적 실행 파일 예시입니다. 마운트와 심볼릭 링크는 생략하고, 실행 권한과 공유 라이브러리는 갖춘 상태로 가정합니다."
    >
      <Node x={83} y={5} w={174} name={file ? 'execve /bin/web' : 'open /etc/banner'} state="active" />
      <path className="wire" d="M170 45V60H90V79M170 60H250V79M90 119V157M250 119V157" />
      <Route key={root + '-' + file} run={root} d={`M170 45V60H${dest}V79`} />
      {[0, 1].map((i) => (
        <g key={i}>
          <Node
            x={i * 160 + 15}
            y={79}
            w={150}
            h={40}
            name={i ? '/srv/box' : '/'}
            state={i === root ? 'active' : ''}
          />
          {i === root && <Route run={file} d={`M${dest} 119V157`} />}
          <Node
            x={i * 160 + 15}
            y={157}
            w={150}
            h={48}
            name={file ? 'bin/web' : 'etc/banner'}
            info={file ? '실행 파일 있음' : i ? 'BOX' : 'HOST'}
            state={i === root ? 'active' : ''}
          />
          <Caption x={90 + 160 * i} y={229} tone={file && i && !loader ? 'warn-text' : 'sub'}>
            {file ? (i && !loader ? '로더 없음' : '로더 있음') : i ? '새 루트의 파일' : '호스트의 파일'}
          </Caption>
        </g>
      ))}
    </Canvas>
  );
}

export function Layers() {
  const [phase, set] = useState(0);
  const { upper, whiteout, visible } = overlay(phase);
  const steps = ['원본 읽기', '복사 직후', '수정', '삭제', 'A 재생성'];
  return (
    <Canvas
      title="이미지 원본과 두 컨테이너의 독립적인 쓰기 레이어"
      height={256}
      controls={
        <>
          <Choices label="A에서 일어난 일" options={steps} value={phase} onChange={set} />
          <div className="actions">
            <button disabled={phase === 0} onClick={() => set(phase - 1)}>
              이전
            </button>
            <button className="go" onClick={() => set((phase + 1) % steps.length)}>
              {['쓰기 시작', 'green 저장', '파일 삭제', 'A 다시 만들기', '처음으로'][phase]}
            </button>
          </div>
        </>
      }
      result={'A · ' + visible + ' / B · blue'}
      reason={
        [
          'A와 B 모두 자기 쓰기 레이어가 비어 있어 아래 이미지에서 읽습니다.',
          'A가 쓰려고 열자 원래 파일이 A의 위층으로 복사됐습니다. 아직 내용은 같습니다.',
          'A는 위층 파일을 먼저 찾습니다. B는 계속 아래층에서 읽습니다.',
          '삭제 표시가 아래의 같은 이름까지 가립니다. B의 파일은 읽을 수 있습니다.',
          '기존 A를 제거하고 같은 이미지로 새 컨테이너를 만들면 삭제 표시가 사라집니다.',
        ][phase]
      }
      note="일반 파일 하나만 그렸습니다. 복사와 수정 사이를 관찰용으로 나눴으며 시간 간격은 실제 디스크 지연과 무관합니다."
    >
      <Caption x={170} y={14} tone="sub">
        /app/color · 프로세스에 보이는 값
      </Caption>
      <path className="wire" d="M85 68V126M85 166V205M255 68V126M255 166V205" />
      <Route
        key={phase}
        run={phase}
        d={phase === 0 || phase === 4 ? 'M85 204V182H5V98H85V68' : 'M85 126V68'}
        failed={whiteout}
      />
      <Route run="B" d="M255 204V182H335V98H255V68" />
      <Node x={12} y={29} w={146} h={39} name={'A · ' + visible} state={whiteout ? 'warn' : 'active'} />
      <Node x={182} y={29} w={146} h={39} name="B · blue" />
      <Caption x={170} y={98} tone="sub">
        upper
      </Caption>
      <g className={phase === 1 ? 'copy-file' : ''}>
        <Node
          x={12}
          y={126}
          w={146}
          name={upper}
          state={whiteout ? 'warn' : phase === 1 || phase === 2 ? 'active' : ''}
        />
      </g>
      <Node x={182} y={126} w={146} name="비어 있음" />
      <Node x={12} y={204} w={316} name="공유 이미지 · blue" info="lower · 읽기 전용" h={46} />
    </Canvas>
  );
}
