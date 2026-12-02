// input.js — keyboard + mouse, read every frame. No lag: the loop polls this
// object directly, so a keypress answers in the same frame it lands.
import { KEYS } from './config.js';

export function createInput() {
  const held = new Set();
  const pressed = new Set(); // edge-triggered, consumed once per frame
  const mouse = { x: 0, y: 0, clicked: false, down: false };

  function codeOf(e) { return e.code; }

  function onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  }
  function onKeyUp(e) { held.delete(e.code); }
  function onMouseMove(e) {
    const r = e.target.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  }
  function onMouseDown(e) { mouse.down = true; mouse.clicked = true; onMouseMove(e); }
  function onMouseUp() { mouse.down = false; }

  return {
    held, pressed, mouse,
    attach(target) {
      target.addEventListener('keydown', onKeyDown);
      target.addEventListener('keyup', onKeyUp);
      target.addEventListener('mousemove', onMouseMove);
      target.addEventListener('mousedown', onMouseDown);
      target.addEventListener('mouseup', onMouseUp);
    },
    // Snapshot for this frame: held directions + one-shot actions.
    poll() {
      const has = (list) => list.some((c) => held.has(c));
      const hit = (list) => list.some((c) => pressed.has(c));
      const snap = {
        left: has(KEYS.left), right: has(KEYS.right),
        up: has(KEYS.up), down: has(KEYS.down),
        stack: hit(KEYS.stack), deliver: hit(KEYS.deliver),
        coffee: hit(KEYS.coffee), shortcut: hit(KEYS.shortcut),
        restart: hit(KEYS.restart), pause: hit(KEYS.pause),
        pick1: hit(KEYS.pick1), pick2: hit(KEYS.pick2), pick3: hit(KEYS.pick3),
        click: mouse.clicked,
        mx: mouse.x, my: mouse.y,
      };
      pressed.clear();
      mouse.clicked = false;
      return snap;
    },
  };
}
