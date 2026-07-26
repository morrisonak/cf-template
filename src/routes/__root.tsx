/// <reference types="vite/client" />
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import * as React from 'react'
import { useState } from 'react'
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary'
import { NotFound } from '~/components/NotFound'
import { ThemeProvider } from '~/components/theme-provider'
import { ThemeToggle } from '~/components/theme-toggle'
import { MobileNav } from '~/components/mobile-nav'
import { GitHubIcon } from '~/components/github-icon'
import { Button } from '~/components/ui/button'
import { siteConfig } from '~/lib/site'
import appCss from '~/styles/app.css?url'
import { seo } from '~/utils/seo'

// Script to prevent flash of unstyled content
const themeScript = `
  (function() {
    const stored = localStorage.getItem('cf-template-theme');
    const theme = stored || 'system';
    const root = document.documentElement;

    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    }
  })();
`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ...seo({
        title: siteConfig.title,
        description: siteConfig.description,
      }),
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico' },
    ],
    scripts: [
      {
        children: themeScript,
      },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
})

function RootComponent() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="cf-template-theme">
        <RootDocument>
          <Outlet />
        </RootDocument>
      </ThemeProvider>
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <nav className="border-b relative">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link
              to="/"
              className="font-bold text-lg hover:text-primary"
              activeProps={{ className: 'text-primary' }}
              activeOptions={{ exact: true }}
            >
              CF Template
            </Link>
            <div className="hidden md:flex gap-6 text-sm">
              <Link
                to="/posts"
                className="hover:text-primary"
                activeProps={{ className: 'text-primary' }}
              >
                Posts
              </Link>
              <Link
                to="/files"
                className="hover:text-primary"
                activeProps={{ className: 'text-primary' }}
              >
                Files
              </Link>
              <Link
                to="/settings"
                className="hover:text-primary"
                activeProps={{ className: 'text-primary' }}
              >
                Settings
              </Link>
              <Link
                to="/about"
                className="hover:text-primary"
                activeProps={{ className: 'text-primary' }}
              >
                About
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" asChild>
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View source on GitHub"
                >
                  <GitHubIcon className="w-5 h-5" />
                </a>
              </Button>
              <ThemeToggle />
              <MobileNav />
            </div>
          </div>
        </nav>
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
        <TanStackRouterDevtools position="bottom-right" />
        <Scripts />
      </body>
    </html>
  )
}
