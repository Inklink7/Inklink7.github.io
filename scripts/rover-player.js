'use strict';

// The original clippy.js character data invokes this callback.
window.clippy = {
  ready(name, data) {
    if (name !== 'Rover') return;

    const rover = document.getElementById('rover');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const excluded = new Set(['Show', 'Hide', 'HideQuick', 'RestPose']);
    const choices = Object.keys(data.animations).filter(animation =>
      !excluded.has(animation) && data.animations[animation].frames.length > 1
    );
    let timer;
    let idleTimer;
    let lastChoice;

    function showFrame(frame) {
      const image = frame && frame.images && frame.images[0];
      if (image) rover.style.backgroundPosition = `-${image[0]}px -${image[1]}px`;
    }

    function rest() {
      showFrame(data.animations.RestPose.frames[0]);
    }

    function randomAnimation() {
      const available = choices.filter(name => name !== lastChoice);
      const pool = available.length ? available : choices;
      if (!pool.length) return null;
      lastChoice = pool[Math.floor(Math.random() * pool.length)];
      return lastChoice;
    }

    function scheduleIdle() {
      clearTimeout(idleTimer);
      if (reducedMotion.matches || document.hidden || !choices.length) return;
      idleTimer = setTimeout(() => play(randomAnimation()), 60000 + Math.random() * 60000);
    }

    function play(name) {
      clearTimeout(timer);
      clearTimeout(idleTimer);
      const animation = data.animations[name];
      if (reducedMotion.matches || document.hidden || !animation) {
        rest();
        scheduleIdle();
        return;
      }
      let index = 0;
      let elapsed = 0;
      function next() {
        if (index >= animation.frames.length || elapsed >= 20000) {
          rest();
          scheduleIdle();
          return;
        }
        const frame = animation.frames[index];
        showFrame(frame);
        const duration = Math.max(40, frame.duration || 100);
        elapsed += duration;
        let nextIndex = index + 1;
        if (frame.branching && frame.branching.branches) {
          let roll = Math.random() * 100;
          for (const branch of frame.branching.branches) {
            roll -= branch.weight;
            if (roll < 0) {
              if (branch.frameIndex >= 0 && branch.frameIndex < animation.frames.length) {
                nextIndex = branch.frameIndex;
              }
              break;
            }
          }
        }
        index = nextIndex;
        timer = setTimeout(next, duration);
      }
      next();
    }

    rover.addEventListener('click', () => play(randomAnimation()));
    reducedMotion.addEventListener('change', () => {
      clearTimeout(timer);
      rest();
      scheduleIdle();
    });
    document.addEventListener('visibilitychange', () => {
      clearTimeout(timer);
      rest();
      scheduleIdle();
    });
    play('Show');
  }
};
