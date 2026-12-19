type Props = {
  speed: number;
  onChange: (value: number) => void;
};

export default function PlaybackSpeed({ speed, onChange }: Props) {
  const next = speed === 1 ? 1.5 : speed === 1.5 ? 0.75 : 1;
  return (
    <button
      type="button"
      className="speed"
      aria-label={`재생 속도 ${speed}배, ${next}배로 변경`}
      onClick={() => onChange(next)}
    >
      {speed}×
    </button>
  );
}
