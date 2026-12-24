import './ui/styles.css';
import { GameEngine } from './engine/GameEngine';

function bootstrap(): void {
  const canvasEl = document.getElementById('game-canvas');
  const uiRootEl = document.getElementById('ui-root');

  if (!(canvasEl instanceof HTMLCanvasElement)) {
    throw new Error('Missing #game-canvas element');
  }
  if (!(uiRootEl instanceof HTMLElement)) {
    throw new Error('Missing #ui-root element');
  }

  const engine = new GameEngine(canvasEl, uiRootEl);
  window.addEventListener('beforeunload', () => engine.destroy(), { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
