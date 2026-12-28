import { MealComparison } from "./virtual-patient";
import { Icon } from "./icon";
import { tasks, type Task } from "@/lib/practice";
import { reflection } from "@/lib/training";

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

export function FinishLesson({
  task,
  next,
  choose,
  retry,
  explore,
}: {
  task: Task;
  next?: Task;
  choose: (t: Task) => void;
  retry: () => void;
  explore: () => void;
}) {
  const [question, answer] = reflection[task];
  return (
    <div className="finish-lesson">
      <details>
        <summary>{question}</summary>
        <p>{answer}</p>
      </details>
      {task === "meal" && <MealComparison />}
      <div>
        {next ? (
          <button className="btn btn-main" onClick={() => choose(next)}>
            המשך · {tasks[next]} <Icon name="left" size={16} />
          </button>
        ) : (
          <button className="btn btn-main" onClick={explore}>
            מעבר לתרגול עצמאי
          </button>
        )}
        <button className="link" onClick={retry}>
          לנסות שוב
        </button>
      </div>
    </div>
  );
}
