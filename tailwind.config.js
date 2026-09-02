/**
 * Nachtkabinett, wie in der ganzen Spielereihe: die Sammlung bei Nacht.
 *
 * Kein Schwarz, sondern tiefes Tintengrün wie das Innere einer Präparateschublade.
 * Kein Reinweiß, sondern Knochen. Die Wärmeskala bleibt dieselbe wie im
 * Artenmonster — hier trägt sie die Bewertung der Kategorien: getroffen,
 * teilweise, daneben.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tinte: 'rgb(var(--tinte) / <alpha-value>)',
        kabinett: 'rgb(var(--kabinett) / <alpha-value>)',
        fach: 'rgb(var(--fach) / <alpha-value>)',
        linie: 'rgb(var(--linie) / <alpha-value>)',
        knochen: 'rgb(var(--knochen) / <alpha-value>)',
        flechte: 'rgb(var(--flechte) / <alpha-value>)',

        // Wärmeskala. treffer/teil/daneben der Kacheln hängen daran.
        fern: 'rgb(var(--fern) / <alpha-value>)',
        weit: 'rgb(var(--weit) / <alpha-value>)',
        mittel: 'rgb(var(--mittel) / <alpha-value>)',
        nah: 'rgb(var(--nah) / <alpha-value>)',
        zinnober: 'rgb(var(--zinnober) / <alpha-value>)',
      },
      fontFamily: {
        // Kreaturennamen und Überschriften, wie eine Tafelbeschriftung.
        tafel: ['Georgia', 'Iowan Old Style', 'Palatino Linotype', 'ui-serif', 'serif'],
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        // Kategorien, Zahlen, Etikettenfelder: alles, was gemessen ist.
        etikett: ['ui-monospace', 'Cascadia Mono', 'Consolas', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        etikett: '0.14em',
      },
      keyframes: {
        aufblenden: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        // Die Kacheln einer Rate-Zeile decken sich nacheinander auf.
        aufdecken: {
          from: { opacity: '0', transform: 'scale(0.85)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        aufblenden: 'aufblenden 260ms ease-out both',
        aufdecken: 'aufdecken 240ms ease-out both',
      },
    },
  },
  plugins: [],
}
