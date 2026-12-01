// Avisos de errores con Sentry (región UE). Solo errores técnicos: sin grabar sesiones,
// sin IP ni datos personales, y solo en la app publicada (no en desarrollo).
import * as Sentry from '@sentry/react'
import { Capacitor } from '@capacitor/core'

const DSN = 'https://3be2cca11ef098f25214cdc152e97ce6@o4512527687942144.ingest.de.sentry.io/4512527878062160'

// Quita correos y teléfonos de cualquier texto que salga en un error.
const limpiar = (s?: string) =>
  s?.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[correo]').replace(/\+?\d[\d\s-]{7,}\d/g, '[teléfono]')

if (import.meta.env.PROD) {
  Sentry.init({
    dsn: DSN,
    environment: Capacitor.isNativePlatform() ? `app-${Capacitor.getPlatform()}` : 'web',
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false, stackFrameVariables: false },
    tracesSampleRate: 0,
    // Ruido de extensiones del navegador y cortes de red que no son fallos de la app.
    ignoreErrors: ['ResizeObserver loop', 'Non-Error promise rejection captured', 'Load failed', 'Failed to fetch', 'NetworkError'],
    denyUrls: [/extensions\//i, /^chrome:\/\//i, /^moz-extension:\/\//i, /^safari-extension:\/\//i],
    beforeSend(event) {
      delete event.user
      if (event.request) { delete event.request.cookies; delete event.request.headers }
      if (event.message) event.message = limpiar(event.message)
      event.exception?.values?.forEach((v) => { v.value = limpiar(v.value) })
      return event
    },
    beforeBreadcrumb(b) {
      // Ni los textos escritos ni las URL completas de las peticiones (llevan tokens de Supabase).
      if (b.category === 'ui.input') return null
      if (b.data?.url) b.data.url = String(b.data.url).split('?')[0]
      if (b.message) b.message = limpiar(b.message)
      return b
    },
  })
}

export { Sentry }
