/**
 * frame-ticker
 * Zero-dependency fixed-FPS animation loop for HTML5 Canvas and browser games.
 */
export function createFrameTicker({ fps = 24, onFrame, onFpsUpdate } = {}) {
  if (typeof onFrame !== 'function') {
    throw new TypeError('onFrame callback must be a function');
  }

  let targetFps = Math.max(1, fps);
  let interval = 1000 / targetFps;
  let rafId = null;
  let lastTime = 0;
  let totalFrames = 0;
  let framesThisSecond = 0;
  let fpsTimer = 0;
  let running = false;

  function tick(now) {
    if (!running) return;
    rafId = requestAnimationFrame(tick);

    if (!lastTime) {
      lastTime = now;
      fpsTimer = now;
      return;
    }

    const delta = now - lastTime;
    if (delta >= interval) {
      lastTime = now - (delta % interval);
      totalFrames++;
      framesThisSecond++;
      onFrame({ frame: totalFrames, delta, targetFps });
    }

    if (typeof onFpsUpdate === 'function' && now - fpsTimer >= 1000) {
      onFpsUpdate(framesThisSecond);
      framesThisSecond = 0;
      fpsTimer = now;
    }
  }

  return {
    start() {
      if (running) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    setFps(newFps) {
      targetFps = Math.max(1, newFps);
      interval = 1000 / targetFps;
    },
    isRunning() {
      return running;
    }
  };
}
