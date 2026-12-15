import { useState } from 'react';

interface Props {
  question: string;
  options: string[];
  correct: number;
  reason: string;
}
export default function Prediction({ question, options, correct, reason }: Props) {
  const [choice, setChoice] = useState<number>();
  return (
    <div className="predict">
      <small>다음 상태 예측</small>
      <strong>{question}</strong>
      <div>
        {options.map((text, i) => (
          <button type="button" key={i} aria-pressed={choice === i} onClick={() => setChoice(i)}>
            {text}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {choice !== undefined && (
          <>
            {choice === correct ? '맞습니다. ' : '정답은 ‘' + options[correct] + '’입니다. '}
            {reason}
          </>
        )}
      </p>
    </div>
  );
}
