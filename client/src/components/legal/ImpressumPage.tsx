import { Bike, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ImpressumPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
        <div className="flex items-center gap-2 rounded-full border bg-background/95 backdrop-blur px-3 py-1.5 shadow-sm">
          <Bike className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold tracking-tight">Velo Hub</span>
          <span className="text-muted-foreground/50">·</span>
          <a href="/legal/ueber-uns" className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
            Über uns
          </a>
          <span className="text-muted-foreground/50">·</span>
          <a
            href="/legal/impressum"
            className="text-xs text-foreground underline-offset-2 hover:underline"
            aria-current="page"
          >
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
            <CardTitle>Impressum</CardTitle>
            <p className="text-sm text-muted-foreground">Angaben gemäss Paragraph 5 TMG.</p>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed">
            <section>
              <h2 className="font-semibold">Diensteanbieter</h2>
              <p>
                Tim Titus Günther
                <br />
                Oberstruth 40
                <br />
                35418 Buseck
                <br />
                Deutschland
              </p>
            </section>

            <section>
              <h2 className="font-semibold">Kontakt</h2>
              <p>E-Mail: tim.sclau(at)gmail.com</p>
            </section>

            <section>
              <h2 className="font-semibold">Umsatzsteuer-ID</h2>

            </section>

            <section>
              <h2 className="font-semibold">Verantwortlich für Inhalte</h2>
              <p>
                Tim Titus Günther
                <br />
                Anschrift wie oben
              </p>
            </section>

            <section>
              <h2 className="font-semibold">Haftung für Inhalte</h2>
              <p>
                Die Inhalte dieser Website wurden mit grösster Sorgfalt erstellt. Für die Richtigkeit,
                Vollständigkeit und Aktualität der Inhalte wird jedoch keine Gewähr übernommen.
              </p>
            </section>

            <section>
              <h2 className="font-semibold">Haftung fuer Links</h2>
              <p>
                Diese Website enthält ggf. Links zu externen Websites Dritter. Auf deren Inhalte haben wir
                keinen Einfluss. Für diese fremden Inhalte wird daher keine Gewähr übernommen.
              </p>
            </section>

            <section>
              <h2 className="font-semibold">Urheberrecht</h2>
              <p>
                Die durch den Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem
                deutschen Urheberrecht. Vervielfältigung, Bearbeitung und Verwertung ausserhalb der Grenzen des
                Urheberrechts bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.
              </p>
            </section>

            <section>
              <h2 className="font-semibold">Streitbeilegung</h2>
              <p>
                Plattform der EU-Kommission zur Online-Streitbeilegung:{' '}
                <a
                  href="https://ec.europa.eu/consumers/odr"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline-offset-2 hover:underline"
                >
                  https://ec.europa.eu/consumers/odr
                </a>
                <br />
                Wir sind nicht verpflichtet und nicht bereit, an einem Streitbeilegungsverfahren vor einer
                Verbraucherschlichtungsstelle teilzunehmen.
              </p>
            </section>

            <p className="pt-2 text-xs text-muted-foreground">Stand: 04.2026</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

