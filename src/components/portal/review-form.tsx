"use client"

import { useActionState } from "react"

import { submitReview } from "@/lib/admin-actions"
import type { ActionState } from "@/lib/actions"
import { fieldClass, labelClass } from "@/components/ui/field"
import { FormMessage, SubmitButton } from "@/components/form-bits"

const initialState: ActionState = {}

export function ReviewForm({ assessmentId }: { assessmentId: number }) {
  const [state, action] = useActionState(submitReview, initialState)

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="assessmentId" value={assessmentId} />
      <div>
        <label className={labelClass} htmlFor="body">Recommendation</label>
        <textarea
          id="body"
          name="body"
          rows={5}
          required
          className={fieldClass}
          placeholder="Findings from the video review and the movement or ergonomic changes the employee should make…"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="score">
          Movement quality score{" "}
          <span className="font-normal text-muted-foreground">(0–100, optional)</span>
        </label>
        <input
          id="score"
          name="score"
          type="number"
          min={0}
          max={100}
          className={fieldClass}
          placeholder="e.g. 72"
        />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="complete"
          className="size-4 rounded border-border accent-[var(--primary)]"
        />
        Mark assessment as completed
      </label>
      <FormMessage state={state} />
      <SubmitButton className="w-full sm:w-auto">Send recommendation</SubmitButton>
    </form>
  )
}
