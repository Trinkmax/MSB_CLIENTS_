"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Scissors } from "lucide-react"
import { loginAction } from "@/lib/actions/auth"
import { toast } from "sonner"

export function LoginForm() {
  const [phone, setPhone] = useState("")
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await loginAction(phone)
      if (result.success) {
        toast.success("Bienvenido a Monaco")
        router.push("/perfil")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Scissors className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Monaco Smart Barber</CardTitle>
          <CardDescription>
            Ingresá con tu número de teléfono para acceder a tu perfil, puntos y beneficios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Número de teléfono</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="3511234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isPending}
                required
                autoFocus
                className="text-lg tracking-wider"
              />
            </div>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                "Ingresar"
              )}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Si no tenés cuenta, registrate en la barbería.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
