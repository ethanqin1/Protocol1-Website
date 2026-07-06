"use client"

import { useActionState } from "react"

import {
  changePassword,
  updateProfile,
  type ActionState,
} from "@/lib/actions"
import { fieldClass, labelClass } from "@/components/ui/field"
import { FormMessage, SubmitButton } from "@/components/form-bits"

const initialState: ActionState = {}

export function ProfileForm({
  defaults,
}: {
  defaults: { name: string; jobTitle: string; department: string; phone: string }
}) {
  const [state, action] = useActionState(updateProfile, initialState)

  return (
    <form action={action} className="grid gap-4">
      <div>
        <label className={labelClass} htmlFor="name">Full name</label>
        <input
          id="name"
          name="name"
          required
          defaultValue={defaults.name}
          className={fieldClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="jobTitle">Job title</label>
          <input
            id="jobTitle"
            name="jobTitle"
            defaultValue={defaults.jobTitle}
            className={fieldClass}
            placeholder="Warehouse Associate"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="department">Department</label>
          <input
            id="department"
            name="department"
            defaultValue={defaults.department}
            className={fieldClass}
            placeholder="Fulfillment"
          />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="phone">Phone</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={defaults.phone}
          className={fieldClass}
          placeholder="(555) 555-5555"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full sm:w-auto">Save profile</SubmitButton>
    </form>
  )
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, initialState)

  return (
    <form action={action} className="grid gap-4">
      <div>
        <label className={labelClass} htmlFor="currentPassword">Current password</label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          className={fieldClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="newPassword">New password</label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={fieldClass}
          placeholder="At least 8 characters"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton variant="outline" className="w-full sm:w-auto">
        Change password
      </SubmitButton>
    </form>
  )
}
