import { AuthShell } from "@/components/auth/auth-shell"
import { RegisterForm } from "@/components/auth/register-form"

export const metadata = { title: "Create account · PetMatch" }

export default function RegisterPage() {
  return (
    <AuthShell title="Join PetMatch" subtitle="Create an account to save favorites and start adopting.">
      <RegisterForm />
    </AuthShell>
  )
}
