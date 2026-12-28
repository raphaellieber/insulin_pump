import { summaryQuestions, answerLabel, type Answers } from "@/lib/questions";

export function AnswerList({ answers, version, sample = false }: { answers: Answers; version: number; sample?: boolean }) {
  return (
    <section className="panel answer-list" aria-labelledby="mine">
      <h2 id="mine" className="mb-2">
        {sample ? "התשובות בדוגמה" : "התשובות שלכם"}
      </h2>
      <dl className="divide-y divide-line">
        {summaryQuestions(answers, version).map((q) => (
          <div key={q.id} className="py-2.5">
            <dt className="text-sm text-soft">{q.title}</dt>
            <dd className="font-medium whitespace-pre-wrap">{answerLabel(q, answers[q.id])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
