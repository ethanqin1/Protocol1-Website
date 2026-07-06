"use client"

import { useActionState } from "react"

import {
  scheduleAssessment,
  uploadVideo,
  type ActionState,
} from "@/lib/actions"
import { ASSESSMENT_TYPES } from "@/lib/portal-constants"
import { fieldClass, labelClass } from "@/components/ui/field"
import { FormMessage, SubmitButton } from "@/components/form-bits"

const initialState: ActionState = {}

export function ScheduleForm() {
  const [state, action] = useActionState(scheduleAssessment, initialState)

  return (
    <form action={action} className="grid gap-4">
      <div>
        <label className={labelClass} htmlFor="type">Assessment type</label>
        <select id="type" name="type" required className={fieldClass} defaultValue="">
          <option value="" disabled>Choose a type</option>
          {ASSESSMENT_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass} htmlFor="scheduledFor">Preferred date and time</label>
        <input
          id="scheduledFor"
          name="scheduledFor"
          type="datetime-local"
          required
          className={fieldClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="notes">
          Anything your care team should know?{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className={fieldClass}
          placeholder="Current discomfort, job tasks, previous injuries…"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full sm:w-auto">Schedule assessment</SubmitButton>
    </form>
  )
}

export function UploadForm({ assessmentId }: { assessmentId: number }) {
  const [state, action] = useActionState(uploadVideo, initialState)

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="assessmentId" value={assessmentId} />
      <div>
        <label className={labelClass} htmlFor="video">Movement video</label>
        <input
          id="video"
          name="video"
          type="file"
          accept="video/*"
          required
          className={`${fieldClass} file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary`}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          MP4, MOV, or WebM up to 200MB. Film the full movement from the side
          when possible.
        </p>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full sm:w-auto">Upload video</SubmitButton>
    </form>
  )
}
