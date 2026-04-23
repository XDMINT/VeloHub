import { Bike, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
        <div className="flex items-center gap-2 rounded-full border bg-background/95 backdrop-blur px-3 py-1.5 shadow-sm">
          <Bike className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold tracking-tight">Velo Hub</span>
          <span className="text-muted-foreground/50">·</span>
          <a
            href="/legal/ueber-uns"
            className="text-xs text-foreground underline-offset-2 hover:underline"
            aria-current="page"
          >
            Über uns
          </a>
          <span className="text-muted-foreground/50">·</span>
          <a href="/legal/impressum" className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
            Impressum
          </a>
        </div>
      </div>

      <main className="mx-auto w-full max-w-3xl px-4 pt-20 pb-8">
        <div className="mb-4">
          <Button asChild variant="ghost" className="pl-0">
            <a href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zur App
            </a>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Über uns</CardTitle>
            <p className="text-sm text-muted-foreground">Warum es Velo Hub gibt und wie die Anwendung funktioniert.</p>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed">
            <section>
              <h2 className="font-semibold">Die Idee</h2>
              <p>
                Velo Hub ist aus dem Wunsch entstanden, mehrtägige Radreisen an einem Ort zu planen:
                BaseCamps, Tagestouren, Transfers und Tagesstruktur sollen nicht in verschiedenen Tools
                verteilt sein, sondern zusammen funktionieren.
              </p>
            </section>

            <section>
              <h2 className="font-semibold">So funktioniert die Anwendung</h2>
              <p>
                Du wählst zuerst einen Trip und legst darin BaseCamps an. Zu jedem BaseCamp kannst du
                Touren und optional Ruhetage verwalten. Zwischen den BaseCamps berechnet Velo Hub
                Transfers, damit der Gesamtplan zeitlich und geografisch stimmig bleibt.
              </p>
              <p>
                In der Karte siehst du alle relevanten Inhalte im Kontext, während Sidebar und Panels
                für Reihenfolge, Kennzahlen und Details dienen. GPX-Dateien lassen sich zusätzlich
                importieren, um bestehende Touren direkt in den Plan zu übernehmen.
              </p>
            </section>

            <p className="pt-2 text-xs text-muted-foreground">Stand: 04.2026</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}


