import './ui/styles.css';
import { GameEngine } from './engine/GameEngine';

function installMobileAntiZoomGuards(): void {
  document.addEventListener(
    'dblclick',
    (e) => {
      e.preventDefault();
    },
    { passive: false },
  );

  const preventGestureZoom = (e: Event): void => {
    e.preventDefault();
  };
  document.addEventListener('gesturestart', preventGestureZoom, { passive: false });
  document.addEventListener('gesturechange', preventGestureZoom, { passive: false });
  document.addEventListener('gestureend', preventGestureZoom, { passive: false });

  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    },
    { passive: false },
  );

  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    },
    { passive: false },
  );
}

function bootstrap(): void {
  installMobileAntiZoomGuards();

  const canvasEl = document.getElementById('game-canvas');
  const uiRootEl = document.getElementById('ui-root');

  if (!(canvasEl instanceof HTMLCanvasElement)) {
    throw new Error('Missing #game-canvas element');
  }
  if (!(uiRootEl instanceof HTMLElement)) {
    throw new Error('Missing #ui-root element');
  }

  const engine = new GameEngine(canvasEl, uiRootEl);
  const onViewportChange = (): void => engine.handleResize();

  window.visualViewport?.addEventListener('resize', onViewportChange);
  requestAnimationFrame(onViewportChange);

  window.addEventListener(
    'beforeunload',
    () => {
      window.visualViewport?.removeEventListener('resize', onViewportChange);
      engine.destroy();
    },
    { once: true },
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
