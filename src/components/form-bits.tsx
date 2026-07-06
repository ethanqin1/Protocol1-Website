"use client"

import { useFormStatus } from "react-dom"
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import type { ActionState } from "@/lib/actions"

/** Submit button that shows a spinner while its parent form's action runs. */
export function SubmitButton({
  children,
  className,
  variant,
  size = "lg",
}: {
  children: React.ReactNode
  className?: string
  variant?: "default" | "outline" | "secondary" | "destructive"
  size?: "default" | "lg" | "sm"
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {pending && <Loader2 className="animate-spin" />}
      {children}
    </button>
  )
}

/** Renders the error/success message returned by a Server Action. */
export function FormMessage({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <p className="flex items-start gap-1.5 text-sm text-destructive" role="alert">
        <CircleAlert className="mt-0.5 size-4 shrink-0" />
        {state.error}
      </p>
    )
  }
  if (state.success) {
    return (
      <p className="flex items-start gap-1.5 text-sm text-primary" role="status">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
        {state.success}
      </p>
    )
  }
  return null
}
