"use client"

import { useActionState } from "react"
import { CheckCircle2 } from "lucide-react"

import { submitDemoRequest, type ActionState } from "@/lib/actions"
import { fieldClass, labelClass } from "@/components/ui/field"
import { FormMessage, SubmitButton } from "@/components/form-bits"

const initialState: ActionState = {}

export function ContactForm() {
  const [state, action] = useActionState(submitDemoRequest, initialState)

  if (state.success) {
    return (
      <div className="mt-6 rounded-xl bg-primary/5 p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-primary" />
        <p className="mt-3 font-semibold">Request received</p>
        <p className="mt-1 text-sm text-muted-foreground">{state.success}</p>
      </div>
    )
  }

  return (
    <form action={action} className="mt-6 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="firstName">First name</label>
          <input id="firstName" name="firstName" required className={fieldClass} placeholder="Jane" />
        </div>
        <div>
          <label className={labelClass} htmlFor="lastName">Last name</label>
          <input id="lastName" name="lastName" required className={fieldClass} placeholder="Doe" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="email">Work email</label>
          <input id="email" name="email" type="email" required className={fieldClass} placeholder="jane@company.com" />
        </div>
        <div>
          <label className={labelClass} htmlFor="company">Company</label>
          <input id="company" name="company" required className={fieldClass} placeholder="Company, Inc." />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="employees">Number of employees</label>
        <select id="employees" name="employees" className={fieldClass} defaultValue="">
          <option value="" disabled>Select a range</option>
          <option>1–50</option>
          <option>51–250</option>
          <option>251–1,000</option>
          <option>1,000+</option>
        </select>
      </div>
      <div>
        <label className={labelClass} htmlFor="message">What are you hoping to solve?</label>
        <textarea id="message" name="message" rows={4} className={fieldClass} placeholder="Tell us about your injury and cost goals…" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="mt-2 w-full sm:w-auto">Request a Demo</SubmitButton>
    </form>
  )
}
