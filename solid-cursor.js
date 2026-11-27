// Runs in the page's main world so it can reach window.monaco.
(() => {
  const SOLID = { cursorBlinking: 'solid' };
  const patched = new WeakSet();

  function fix(editor) {
    if (editor.getRawOptions?.().cursorBlinking !== 'solid') {
      editor.updateOptions(SOLID);
    }
    if (patched.has(editor)) return;
    patched.add(editor);
    // If the site later resets options, put blinking back to solid.
    editor.onDidChangeConfiguration?.(() => {
      if (editor.getRawOptions().cursorBlinking !== 'solid') editor.updateOptions(SOLID);
    });
  }

  let hooked = false;
  function hookMonaco() {
    const api = window.monaco?.editor;
    if (!api) return false;
    if (!hooked) {
      hooked = true;
      api.onDidCreateEditor?.(fix);
    }
    api.getEditors?.().forEach(fix);
    return true;
  }

  // Monaco loads lazily, so poll cheaply until the global appears. Once
  // hooked, onDidCreateEditor covers future editors and polling stops.
  // Sites that bundle Monaco without a window.monaco global are handled by
  // solid-cursor.css instead.
  if (!hookMonaco()) {
    const timer = setInterval(() => {
      if (hookMonaco()) clearInterval(timer);
    }, 1000);
  }
})();
