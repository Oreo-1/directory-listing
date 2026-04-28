// =============================================================================
// events.js — Navigation, context menu, view-mode toggling, sort/filter logic,
//              and all DOM event listener wiring.
// =============================================================================

import state from './state.js';
import { showToast, renderList } from './ui.js';
import { getFileType } from './utils.js';
// fetchFiles is imported lazily inside navigateTo to break the circular chain:
//   api.js → events.js (getFilteredFiles) → api.js

// ---------- DOM refs ----------

const listViewBtn  = document.getElementById('listViewBtn');
const gridViewBtn  = document.getElementById('gridViewBtn');
const sortSelect   = document.getElementById('sortSelect');
const searchInput  = document.getElementById('searchInput');
const contextMenu  = document.getElementById('contextMenu');

// ---------- Filtering & sorting ----------

export function getFilteredFiles() {
    let files = [...state.allFiles];

    if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase();
        files = files.filter(f => f.name.toLowerCase().includes(q));
    }

    files.sort((a, b) => {
        // Folders always sort above files
        if (a.type === 'folder' && b.type !== 'folder') return -1;
        if (a.type !== 'folder' && b.type === 'folder') return 1;

        switch (state.sortBy) {
            case 'name': return a.name.localeCompare(b.name);
            case 'size': return (a.size || 0) - (b.size || 0);
            case 'date': return new Date(a.date) - new Date(b.date);
            case 'type': return getFileType(a.name).localeCompare(getFileType(b.name));
            default:     return 0;
        }
    });

    return files;
}

// ---------- Navigation ----------

export function navigateTo(path) {
    state.currentPath = path;
    // Dynamic import breaks the events ↔ api circular dependency at runtime
    import('./api.js').then(({ fetchFiles }) => fetchFiles(path, navigateTo));
}

// ---------- View mode ----------

export function setViewMode(mode) {
    state.viewMode = mode;

    if (mode === 'list') {
        listViewBtn.classList.add('bg-[var(--accent)]', 'text-black');
        listViewBtn.classList.remove('text-[var(--fg-muted)]');
        listViewBtn.setAttribute('aria-pressed', 'true');
        gridViewBtn.classList.remove('bg-[var(--accent)]', 'text-black');
        gridViewBtn.classList.add('text-[var(--fg-muted)]');
        gridViewBtn.setAttribute('aria-pressed', 'false');
    } else {
        gridViewBtn.classList.add('bg-[var(--accent)]', 'text-black');
        gridViewBtn.classList.remove('text-[var(--fg-muted)]');
        gridViewBtn.setAttribute('aria-pressed', 'true');
        listViewBtn.classList.remove('bg-[var(--accent)]', 'text-black');
        listViewBtn.classList.add('text-[var(--fg-muted)]');
        listViewBtn.setAttribute('aria-pressed', 'false');
    }

    renderList(getFilteredFiles());
}

// ---------- Context menu ----------

export function showContextMenu(event, fileName) {
    event.preventDefault();
    state.selectedFile = fileName;

    contextMenu.style.left = `${event.clientX}px`;
    contextMenu.style.top  = `${event.clientY}px`;
    contextMenu.classList.remove('hidden');

    // Nudge menu back on-screen if it overflows the viewport
    requestAnimationFrame(() => {
        const rect = contextMenu.getBoundingClientRect();
        if (rect.right  > window.innerWidth)  contextMenu.style.left = `${window.innerWidth  - rect.width  - 10}px`;
        if (rect.bottom > window.innerHeight) contextMenu.style.top  = `${window.innerHeight - rect.height - 10}px`;
    });
}

export function hideContextMenu() {
    contextMenu.classList.add('hidden');
    state.selectedFile = null;
}

// ---------- Context menu actions ----------

function handleContextMenuAction(action) {
    if (!state.selectedFile) return;

    const fileObj = state.allFiles.find(f => f.name === state.selectedFile);
    const fileUrl = fileObj ? fileObj.path : state.selectedFile;

    switch (action) {
        case 'download':
            if (fileObj?.type === 'folder') {
                showToast('Cannot download folders');
            } else {
                const link = document.createElement('a');
                link.href     = fileUrl;
                link.download = state.selectedFile;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showToast(`Downloading ${state.selectedFile}...`);
            }
            break;

        case 'copy-link':
            navigator.clipboard.writeText(`${window.location.origin}${fileUrl}`);
            showToast('Link copied to clipboard');
            break;
    }

    hideContextMenu();
}

// ---------- Register all event listeners ----------

export function registerEventListeners() {
    // Search
    searchInput.addEventListener('input', e => {
        state.searchQuery = e.target.value;
        renderList(getFilteredFiles());
    });

    // Sort
    sortSelect.addEventListener('change', e => {
        state.sortBy = e.target.value;
        renderList(getFilteredFiles());
    });

    // View toggle
    listViewBtn.addEventListener('click', () => setViewMode('list'));
    gridViewBtn.addEventListener('click', () => setViewMode('grid'));

    // Context menu item clicks
    contextMenu.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => handleContextMenuAction(btn.dataset.action));
    });

    // Close context menu when clicking outside it
    document.addEventListener('click', e => {
        if (!contextMenu.contains(e.target)) hideContextMenu();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') hideContextMenu();
    });

    // Expose helpers needed by inline onclick="" attributes in the HTML
    window.navigateTo    = navigateTo;
    window.showContextMenu = showContextMenu;
}
