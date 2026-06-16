"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { QUIZ_QUESTIONS } from "@/lib/quiz-questions"
import { saveQuizAnswers } from "@/app/actions/quiz"
import type { QuizAnswers } from "@/lib/types"

export function QuizFlow({ initialAnswers }: { initialAnswers: QuizAnswers }) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>(initialAnswers)
  const [saving, setSaving] = useState(false)

  const question = QUIZ_QUESTIONS[step]
  const isLast = step === QUIZ_QUESTIONS.length - 1
  const progress = ((step + 1) / QUIZ_QUESTIONS.length) * 100

  const currentValue = answers[question.id]
  const hasAnswer =
    question.type === "multi"
      ? Array.isArray(currentValue) && currentValue.length > 0
      : Boolean(currentValue)

  function selectSingle(value: string) {
    setAnswers((prev) => ({ ...prev, [question.id]: value }))
  }

  function toggleMulti(value: string) {
    setAnswers((prev) => {
      const list = Array.isArray(prev.preferences) ? prev.preferences : []
      const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
      return { ...prev, preferences: next }
    })
  }

  async function handleNext() {
    if (!isLast) {
      setStep((s) => s + 1)
      return
    }
    setSaving(true)
    const res = await saveQuizAnswers(answers)
    if (!res.ok && res.error === "not-authenticated") {
      // Stash answers for after login
      try {
        sessionStorage.setItem("petmatch_quiz", JSON.stringify(answers))
      } catch {}
      router.push("/login?next=/quiz/results")
      return
    }
    router.push("/quiz/results")
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground">
          <span>
            Step {step + 1} of {QUIZ_QUESTIONS.length}
          </span>
          <span className="text-accent">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <div key={step} className="flex flex-col gap-2 animate-fade-in-up">
        <h1 className="text-balance text-2xl font-semibold md:text-3xl">{question.title}</h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">{question.subtitle}</p>
      </div>

      <div
        className={cn(
          "grid gap-3",
          question.type === "multi" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2",
        )}
      >
        {question.options.map((opt) => {
          const selected =
            question.type === "multi"
              ? Array.isArray(currentValue) && currentValue.includes(opt.value)
              : currentValue === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => (question.type === "multi" ? toggleMulti(opt.value) : selectSingle(opt.value))}
              className={cn(
                "group flex items-center gap-4 rounded-xl border p-4 text-left transition-all",
                selected
                  ? "border-accent bg-accent/10"
                  : "border-border bg-surface hover:border-muted-foreground/40 hover:bg-surface-hover",
              )}
            >
              {opt.icon && (
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                    selected ? "bg-accent text-primary-foreground" : "bg-bg text-muted-foreground",
                  )}
                >
                  <opt.icon className="h-5 w-5" />
                </span>
              )}
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{opt.label}</span>
                {opt.description && <span className="text-sm text-muted-foreground">{opt.description}</span>}
              </span>
              {selected && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-primary-foreground">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || saving}
          className="rounded-pill"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button onClick={handleNext} disabled={!hasAnswer || saving} className="rounded-pill font-medium">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isLast ? (
            "See my matches"
          ) : (
            "Continue"
          )}
          {!saving && !isLast && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
