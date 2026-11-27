const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function game(options = {}) {
  const elements = new Map(), handlers = new Map(), frames = [];
  const storage = options.storage ?? new Map();
  const drawing = options.drawing ?? new Proxy({createLinearGradient: () => ({addColorStop() {}})}, {
    get: (object, key) => object[key] ?? (() => {}),
    set: (object, key, value) => (object[key] = value, true),
  });
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      style: {}, hidden: false, textContent: '', innerHTML: '', handlers: {},
      addEventListener(event, handler) { this.handlers[event] = handler; },
      getContext: () => drawing,
      showModal() { this.open = true; },
      close() { this.open = false; this.handlers.close?.(); },
    });
    return elements.get(id);
  }
  const context = vm.createContext({
    document: {getElementById: element, querySelectorAll: () => []},
    window: {addEventListener(event, handler) {
      if (!handlers.has(event)) handlers.set(event, []);
      handlers.get(event).push(handler);
    }},
    requestAnimationFrame(callback) { frames.push(callback); },
    Math, console,
    localStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value)},
  });
  for (const file of ['player-state.js', 'game.js', 'part-three.js', 'later-parts.js', 'finale-parts.js', 'escape-parts.js', 'rhythm-market.js', 'player-gear.js', 'secret-endings.js', 'chess-rules.js', 'giant-chess.js', 'player-progression.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
  }
  let now = 0;
  const run = source => vm.runInContext(source, context);
  function tick(count = 1) {
    for (let i = 0; i < count; i++) {
      assert.equal(frames.length, 1, 'the animation loop must keep running');
      frames.shift()(now += 16);
      assert.equal(frames.length, 1, 'the next frame must be scheduled');
    }
  }
  function key(event, key, options = {}) {
    for (const handler of handlers.get(event) ?? []) handler({key, repeat: false, preventDefault() {}, ...options});
  }
  return {run, tick, key, element};
}


module.exports = {game};
