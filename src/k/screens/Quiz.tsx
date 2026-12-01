import { useState } from "react";
import { useLoaderData } from "@tanstack/react-router";
import { Alert, AlertDescription, AlertTitle } from "@prototipos/ui/components/alert";
import { Button } from "@prototipos/ui/components/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { Label } from "@prototipos/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@prototipos/ui/components/radio-group";
import { ScreenTitle } from "../components/ScreenTitle";
import type { QuizData } from "../content/types";

type Phase = "choose" | "feedback" | "result";

export default function Quiz() {
  const data = useLoaderData({ strict: false }) as QuizData;
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("choose");
  const [correctCount, setCorrectCount] = useState(0);

  const question = data.questions[index];
  const selected = question?.options.find((option) => option.id === choice);
  const last = index >= data.questions.length - 1;

  function confirm() {
    if (!selected) return;
    if (selected.correct) setCorrectCount((count) => count + 1);
    setPhase("feedback");
  }

  function next() {
    if (last) {
      setPhase("result");
      return;
    }
    setIndex((current) => current + 1);
    setChoice(null);
    setPhase("choose");
  }

  function again() {
    setIndex(0);
    setChoice(null);
    setCorrectCount(0);
    setPhase("choose");
  }

  if (phase === "result") {
    return (
      <div>
        <ScreenTitle title={data.title} description={data.description} />
        <Card>
          <CardHeader>
            <CardTitle>
              {correctCount} de {data.questions.length}
            </CardTitle>
            <CardDescription>{data.resultTitle}</CardDescription>
            <CardDescription>{data.resultDescription}</CardDescription>
          </CardHeader>
        </Card>
        <Button className="mt-4" variant="outline" onClick={again}>
          Otra vez
        </Button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <p className="mb-3 text-sm text-muted-foreground">
        {index + 1} de {data.questions.length}
      </p>
      <h3 className="mb-4 text-base font-medium">{question.prompt}</h3>
      <RadioGroup
        value={choice ?? ""}
        onValueChange={setChoice}
        disabled={phase === "feedback"}
        aria-label={question.prompt}
        className="gap-2"
      >
        {question.options.map((option) => {
          const optionId = `${question.id}-${option.id}`;
          return (
            <div
              key={option.id}
              className="flex items-start gap-3 rounded-md border border-border p-3"
            >
              <RadioGroupItem
                value={option.id}
                id={optionId}
                className="mt-0.5"
              />
              <Label htmlFor={optionId} className="font-normal">
                {option.label}
              </Label>
            </div>
          );
        })}
      </RadioGroup>

      {phase === "feedback" && selected ? (
        <Alert
          className="mt-4"
          variant={selected.correct ? "default" : "destructive"}
        >
          <AlertTitle>{selected.correct ? "Bien" : "No es esa"}</AlertTitle>
          <AlertDescription>{selected.feedback}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-4">
        {phase === "choose" ? (
          <Button type="button" disabled={!choice} onClick={confirm}>
            Responder
          </Button>
        ) : (
          <Button type="button" onClick={next}>
            {last ? "Ver resultado" : "Siguiente"}
          </Button>
        )}
      </div>
    </div>
  );
}
