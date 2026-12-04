import type { SceneSharedRefs } from '../types/coffee'

type ScrollListener = (progress: number) => void

const scrollListeners = new Set<ScrollListener>()

export interface ExtendedSceneStore extends SceneSharedRefs {
  /** Exact vertical scroll offset measured in viewport heights (0.0 = Hero, 1.0 = Origin, 2.0 = Tasting, 3.0 = Shop) */
  scrollScreens: number
  /** Active editorial theme flag for smooth 3D studio lighting crossfade */
  isDarkTheme: boolean
}

export const sceneStore: ExtendedSceneStore = {
  scrollProgress: 0,
  scrollScreens: 0,
  isDarkTheme: false,
  dragRotY: 0,
  dragRotX: 0,
  dragVelY: 0,
  isDragging: false,
  spotlightX: 50,
  spotlightOpacity: 1,
  annotations: {
    crema: {
      id: 'crema',
      label: 'GOLDEN CREMA LAYER',
      sublabel: 'Dense micro-foam aromatics',
      x: 0,
      y: 0,
      visible: false,
      opacity: 0,
    },
    valve: {
      id: 'valve',
      label: 'VELVETY MICROFOAM',
      sublabel: 'Silky steamed milk texture',
      x: 0,
      y: 0,
      visible: false,
      opacity: 0,
    },
    oils: {
      id: 'oils',
      label: 'ROASTED ARABICA OILS',
      sublabel: 'Slow Maillard surface sheen',
      x: 0,
      y: 0,
      visible: false,
      opacity: 0,
    },
  },
}

export function setScrollMetrics(progress: number, scrollScreens: number) {
  sceneStore.scrollProgress = progress
  sceneStore.scrollScreens = scrollScreens
  for (const listener of scrollListeners) {
    listener(progress)
  }
}

export function setSceneTheme(isDark: boolean) {
  sceneStore.isDarkTheme = isDark
}

export function subscribeScrollProgress(listener: ScrollListener): () => void {
  scrollListeners.add(listener)
  listener(sceneStore.scrollProgress)
  return () => {
    scrollListeners.delete(listener)
  }
}

export function resetSceneRotation() {
  sceneStore.dragRotY = 0
  sceneStore.dragRotX = 0
  sceneStore.dragVelY = 0
}
