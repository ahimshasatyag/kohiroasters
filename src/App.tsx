import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AmbientBackdrop } from './components/hud/AmbientBackdrop'
import { AnnotationsLayer } from './components/hud/AnnotationsLayer'
import { Header } from './components/hud/Header'
import { ScrollCue } from './components/hud/ScrollCue'
import { SideDotRail } from './components/hud/SideDotRail'
import { ConfiguratorSection } from './components/sections/ConfiguratorSection'
import { FooterSection } from './components/sections/FooterSection'
import { HeroSection } from './components/sections/HeroSection'
import { OriginSection } from './components/sections/OriginSection'
import { TastingSection } from './components/sections/TastingSection'
import { CoffeeSceneCanvas } from './components/three/CoffeeSceneCanvas'
import { CartDrawer } from './components/ui/CartDrawer'
import { Preloader } from './components/ui/Preloader'
import { ToastContainer } from './components/ui/ToastContainer'
import { ROAST_VARIANTS } from './data/coffeeData'
import { useCart } from './hooks/useCart'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useScrollProgress } from './hooks/useScrollProgress'
import { setSceneTheme } from './store/sceneStore'
import type {
  GrindSize,
  RoastVariantId,
  ToastMessage,
} from './types/coffee'
import { formatIDR } from './utils/format'

export function App() {
  const [selectedVariantId, setSelectedVariantId] =
    useState<RoastVariantId>('dark')
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem('kohi-theme') === 'dark'
  })
  const [sceneReady, setSceneReady] = useState(false)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const toastCounterRef = useRef(0)

  const isMobile = useMediaQuery('(max-width: 1023px)')
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  // Sync initial & subsequent theme to DOM root, localStorage, and 3D lighting store
  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', isDarkTheme)
    setSceneTheme(isDarkTheme)
    try {
      window.localStorage.setItem('kohi-theme', isDarkTheme ? 'dark' : 'light')
    } catch {
      // Ignore storage restrictions
    }
  }, [isDarkTheme])

  const handleToggleTheme = useCallback(
    (origin: { x: number; y: number }) => {
      const nextDark = !isDarkTheme

      const applyTheme = () => {
        document.documentElement.classList.toggle('theme-dark', nextDark)
        setSceneTheme(nextDark)
        flushSync(() => {
          setIsDarkTheme(nextDark)
        })
      }

      // Use native GPU View Transitions API circular reveal from exact toggle button coordinates
      // (Falls back cleanly to CSS @property typed color interpolation on unsupported browsers)
      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> }
      }

      if (
        !prefersReducedMotion &&
        typeof docWithTransition.startViewTransition === 'function'
      ) {
        const endRadius = Math.hypot(
          Math.max(origin.x, window.innerWidth - origin.x),
          Math.max(origin.y, window.innerHeight - origin.y),
        )

        const transition = docWithTransition.startViewTransition(applyTheme)
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${origin.x}px ${origin.y}px)`,
                  `circle(${endRadius}px at ${origin.x}px ${origin.y}px)`,
                ],
              },
              {
                duration: 720,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              },
            )
          })
          .catch(() => {
            // Gracefully ignore if interrupted by a rapid second click
          })
      } else {
        applyTheme()
      }
    },
    [isDarkTheme, prefersReducedMotion],
  )

  const { activeSectionIndex, isPastHeroCue, scrollToSection } =
    useScrollProgress(prefersReducedMotion)

  const cart = useCart()
  const selectedVariant = ROAST_VARIANTS[selectedVariantId]

  const pushToast = useCallback(
    (
      title: string,
      description?: string,
      tone: ToastMessage['tone'] = 'crema',
    ) => {
      const id = ++toastCounterRef.current
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, 3800)
    },
    [],
  )

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const handleSelectVariant = useCallback((variantId: RoastVariantId) => {
    setSelectedVariantId(variantId)
  }, [])

  const handleAddToCart = useCallback(
    (variantId: RoastVariantId, grindSize: GrindSize, quantity: number) => {
      const variant = ROAST_VARIANTS[variantId]
      cart.addItem(variantId, grindSize, quantity)
      cart.setIsOpen(true)
      pushToast(
        'Added to Bag',
        `${quantity}× ${variant.productName} (${grindSize})`,
        'success',
      )
    },
    [cart, pushToast],
  )

  const handleCheckout = useCallback(() => {
    const totalSummary = formatIDR(cart.subtotal)
    const count = cart.totalCount
    cart.clearCart()
    cart.setIsOpen(false)
    pushToast(
      'Order Reserved — Roast Queued',
      `${count} item(s) · ${totalSummary}. Payment gateway integration is scheduled for Phase 2.`,
      'success',
    )
  }, [cart, pushToast])

  const handleSubscribe = useCallback(
    (email: string) => {
      pushToast(
        'Welcome to KŌHĪ Dispatch',
        `Subscribed ${email} for micro-lot release alerts.`,
        'info',
      )
    },
    [pushToast],
  )

  return (
    <div className="relative min-h-screen w-full bg-espresso text-milk overflow-x-hidden">
      <Preloader sceneReady={sceneReady} />

      {/* Layer 1 (z-0): Base Background & GPU-Composited Studio Glow */}
      <AmbientBackdrop />

      {/* Layer 2 (z-10): Fixed Fullscreen 3D Vertical Brewing World */}
      <CoffeeSceneCanvas
        variant={selectedVariant}
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
        onReady={() => setSceneReady(true)}
      />

      {/* Layer 3 (z-20): Desktop Projected 3D Callout Pins */}
      <AnnotationsLayer isMobile={isMobile} />

      {/* Layer 4 (z-30): Editorial Scroll Content synchronized with the 3D brewing pipeline */}
      <main className="relative w-full">
        <HeroSection onExploreRoast={() => scrollToSection('section-shop')} />
        <OriginSection />
        <TastingSection />
        <ConfiguratorSection
          selectedVariant={selectedVariant}
          onSelectVariant={handleSelectVariant}
          onAddToCart={handleAddToCart}
        />
        <FooterSection
          onNavigateSection={scrollToSection}
          onSubscribe={handleSubscribe}
        />
      </main>

      {/* Layer 5 (z-50): Global Minimal HUD, Side-Dot Rail & Scroll Cue */}
      <Header
        cartCount={cart.totalCount}
        isDarkTheme={isDarkTheme}
        onToggleTheme={handleToggleTheme}
        onOpenCart={() => cart.setIsOpen(true)}
        onNavigateSection={scrollToSection}
      />
      <SideDotRail
        activeIndex={activeSectionIndex}
        onSelectSection={scrollToSection}
      />
      <ScrollCue
        hidden={isPastHeroCue}
        onScrollNext={() => scrollToSection('section-origin')}
      />

      {/* Slide-Over Cart Drawer (z-70) */}
      <CartDrawer
        isOpen={cart.isOpen}
        items={cart.items}
        totalCount={cart.totalCount}
        subtotal={cart.subtotal}
        onClose={() => cart.setIsOpen(false)}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onCheckout={handleCheckout}
        onBrowseRoasts={() => scrollToSection('section-shop')}
      />

      {/* Custom Notification Toasts (z-80) */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

export default App
