import '@fontsource-variable/archivo/standard.css'
import '@fontsource-variable/noto-sans/wght.css'
import './globals.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
