import { withQuery } from 'ufo'
import { defineNuxtPlugin, navigateTo, useAppConfig, useHanko, useRoute } from '#imports'

// Opt-in via `hanko: { syncSessionEvents: true }`.
//
// The Hanko SDK broadcasts `session-expired` and `user-logged-out` events to
// every open tab via a BroadcastChannel. Without a listener registered, a
// logout in tab A — or a session that expires while tab B is idle — leaves
// the other tabs sitting on a protected page until the next navigation
// triggers the route middleware.
//
// This plugin registers global handlers that redirect to `redirects.login`
// (preserving the current path as `?redirect=`) so every tab reacts to the
// event immediately.
export default defineNuxtPlugin(() => {
  const hanko = useHanko()
  if (!hanko) return

  const redirects = useAppConfig().hanko.redirects

  const redirectToLogin = () => {
    const route = useRoute()
    if (route.path === redirects.login) return
    return navigateTo(withQuery(redirects.login, { redirect: route.path }))
  }

  hanko.onSessionExpired(() => { redirectToLogin() })
  hanko.onUserLoggedOut(() => { redirectToLogin() })
})
