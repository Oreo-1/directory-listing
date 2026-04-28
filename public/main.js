// =============================================================================
// main.js — Application entry point.
//
// Replaces app.js. Referenced in index.html as:
//   <script type="module" src="main.js"></script>
//
// Dependency graph (no circular edges at load time):
//
//   main.js
//     ├── events.js   (registerEventListeners, setViewMode, navigateTo)
//     │     ├── state.js
//     │     ├── ui.js      (renderList, showToast)
//     │     │     ├── state.js
//     │     │     ├── utils.js
//     │     │     └── config.js
//     │     └── utils.js   (getFileType)
//     └── api.js      ← imported dynamically inside navigateTo()
//           ├── state.js
//           ├── ui.js
//           └── events.js  (getFilteredFiles)
// =============================================================================

import { registerEventListeners, setViewMode, navigateTo } from './events.js';

function init() {
    registerEventListeners();

    // Apply default view mode (also sets correct button highlight state)
    setViewMode('list');

    // Load the root directory
    navigateTo('/');
}

init();
