"use server"

import { createServiceClient } from "@/lib/supabase/server"
import { setSession, clearSession, getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import type { Client } from "@/lib/types/database"

interface LoginResult {
  success: boolean
  error?: string
}

export async function loginAction(phone: string): Promise<LoginResult> {
  const digits = phone.replace(/\D/g, "")

  if (digits.length < 8) {
    return { success: false, error: "Ingresá un número de teléfono válido" }
  }

  const supabase = await createServiceClient()

  const { data: client, error } = await supabase
    .from("clients")
    .select("*")
    .eq("phone", digits)
    .maybeSingle()

  if (error) {
    return { success: false, error: "Error al buscar tu cuenta" }
  }

  if (!client) {
    return {
      success: false,
      error: "No encontramos tu cuenta. Registrate en la barbería para acceder.",
    }
  }

  await supabase
    .from("clients")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", client.id)

  await setSession(client.id)

  return { success: true }
}

export async function logoutAction(): Promise<void> {
  await clearSession()
  redirect("/login")
}

export async function getClientData(): Promise<Client | null> {
  const clientId = await getSession()
  if (!clientId) return null

  const supabase = await createServiceClient()

  const { data } = await supabase
    .from("clients")
    .select("*")
    .eq("id", clientId)
    .maybeSingle()

  return (data as Client) ?? null
}
