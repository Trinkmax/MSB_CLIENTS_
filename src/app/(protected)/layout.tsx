import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { getClientData } from "@/lib/actions/auth"
import { BottomNav } from "@/components/bottom-nav"
import { SessionProvider } from "@/components/session-provider"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const client = await getClientData()
  if (!client) redirect("/login")

  return (
    <SessionProvider client={client}>
      <div className="pb-20">
        {children}
      </div>
      <BottomNav />
    </SessionProvider>
  )
}
