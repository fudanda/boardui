"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { CheckboxCard } from "@/components/base/checkbox/checkbox-card";
import { RadioCard } from "@/components/base/radio/radio-card";
import { RadioGroup } from "@/components/base/radio/radio";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { Input } from "@/components/base/input/input";
import { useBoardMotion } from "@/components/foundations/appearance/motion";
import { useDirection } from "@/components/foundations/direction/direction";
import { Panel, secondary } from "@/components/application/insights/panels";
import { questions, toggle, valid, type Answer } from "./run";

export function Questionnaire({ onStart, busy }: { onStart: (answers: Answer[]) => void; busy: boolean }) {
  const t = useTranslate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>(() => questions.map(() => ({ selected: [], custom: "" })));
  const [sign, setSign] = useState(1);
  const title = useRef<HTMLHeadingElement>(null);
  const direction = useDirection();
  const reduced = useBoardMotion();
  const { options, multi, title: question } = questions[step];
  const answer = answers[step];
  const last = step === questions.length - 1;
  function update(next: Answer) {
    setAnswers(old => old.map((value, index) => step === index ? next : value));
  }
  function go(index: number) {
    setSign((index < step ? -1 : 1) * (direction === "rtl" ? -1 : 1));
    setStep(index);
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }));
  }
  return (
    <Panel title={t("Build a brief")} description={"Step " + (step + 1) + " of " + questions.length}>
      <ProgressBar aria-label={t("Questionnaire progress")} value={step + 1} maxValue={questions.length} />
      <motion.div layout={reduced ? false : "size"} className="flex flex-col gap-3"
        onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || (e.target as HTMLElement).matches('input:not([type="radio"]):not([type="checkbox"]),textarea')) return;
          const option = options[Number(e.key) - 1];
          if (option) { e.preventDefault(); update(toggle(answer, option, multi)); }
        }}>
        <motion.div key={step} initial={reduced ? false : { opacity: 0, x: sign * 12 }} animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-2">
          <h3 tabIndex={-1} ref={title} className="text-headline-medium text-text-primary outline-none">{t(question)}</h3>
          <p className={secondary}>{multi ? t("Select one or more") : t("Select one")} {t("· Use keys 1–4 while focused here.")}</p>
          {multi ? options.map((option, index) => (
            <CheckboxCard key={option} title={index + 1 + ". " + t(option)} isSelected={answer.selected.includes(option)}
              onChange={() => update(toggle(answer, option, true))} />
          )) : <RadioGroup aria-label={t(question)} className="flex flex-col gap-2" value={answer.selected[0] ?? ""}
            onChange={option => update(toggle(answer, option, false))}>
            {options.map((option, index) => <RadioCard key={option} value={option} title={index + 1 + ". " + t(option)} />)}
          </RadioGroup>}
          {answer.selected.includes("Other") && <Input label={t("Your answer")} value={answer.custom} maxLength={80}
            onChange={custom => update({ ...answer, custom })} />}
        </motion.div>
        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="secondary" disabled={step === 0} onClick={() => go(step - 1)}>{t("Back")}</Button>
          <Button disabled={!valid(answer) || (last && busy)}
            onClick={() => last ? onStart(answers) : go(step + 1)}>{last ? t("Start run") : t("Next")}</Button>
        </div>
      </motion.div>
    </Panel>
  );
}
