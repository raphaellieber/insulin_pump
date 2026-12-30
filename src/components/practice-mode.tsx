import { Icon } from "./icon";

export function PracticeMode({ free, change }: { free: boolean; change: (free: boolean) => void }) {
  return (
    <div className="lab-switch mode-picker" role="group" aria-label="אופן התרגול">
      <button type="button" aria-pressed={!free} onClick={() => change(false)}>
        <Icon name="pump" size={20} />
        <span>
          הדרכה<small>צעד אחר צעד</small>
        </span>
      </button>
      <button type="button" aria-pressed={free} onClick={() => change(true)}>
        <Icon name="filters" size={20} />
        <span>
          תרגול עצמאי<small>הדמיה חופשית</small>
        </span>
      </button>
    </div>
  );
}
