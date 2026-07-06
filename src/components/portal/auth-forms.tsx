"use client"

import { useActionState } from "react"

import { login, register, type ActionState } from "@/lib/actions"
import { fieldClass, labelClass } from "@/components/ui/field"
import { FormMessage, SubmitButton } from "@/components/form-bits"

const initialState: ActionState = {}

export function LoginForm() {
  const [state, action] = useActionState(login, initialState)

  return (
    <form action={action} className="mt-8 grid gap-4">
      <div>
        <label className={labelClass} htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={fieldClass}
          placeholder="you@company.com"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={fieldClass}
          placeholder="••••••••"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="mt-2 w-full">Sign in</SubmitButton>
    </form>
  )
}

export function RegisterForm() {
  const [state, action] = useActionState(register, initialState)

  return (
    <form action={action} className="mt-8 grid gap-4">
      <div>
        <label className={labelClass} htmlFor="name">Full name</label>
        <input
          id="name"
          name="name"
          required
          autoComplete="name"
          className={fieldClass}
          placeholder="Jane Doe"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="email">Work email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={fieldClass}
          placeholder="you@company.com"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={fieldClass}
          placeholder="At least 8 characters"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="mt-2 w-full">Create account</SubmitButton>
    </form>
  )
}
