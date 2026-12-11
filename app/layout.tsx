import type { Metadata } from 'next'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'EXTIN-SAFE | Protección contra incendios certificada',
  description: 'Venta, recarga y pruebas hidrostáticas certificadas de extintores en Santiago. Atención industrial, comercial y residencial.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
