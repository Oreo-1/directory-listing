// =============================================================================
// ui.js — All DOM rendering: breadcrumbs, stats bar, file list (list + grid),
//          toast notifications, and empty state toggling.
// =============================================================================

import { FILE_TYPES } from './config.js';
import { formatBytes, formatDate, getFileType, getFileIcon, highlightMatch } from './utils.js';
import state from './state.js';

// ---------- DOM refs (resolved once at module load) ----------

const fileListEl   = document.getElementById('fileList');
const statsBarEl   = document.getElementById('statsBar');
const breadcrumbsEl = document.getElementById('breadcrumbs');
const emptyState   = document.getElementById('emptyState');
const toast        = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// ---------- Toast ----------

export function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
        toast.classList.remove('opacity-100', 'translate-y-0');
    }, 2500);
}

// ---------- Breadcrumbs ----------

// navigateTo is passed in to avoid a circular dependency with events.js
export function renderBreadcrumbs(navigateTo) {
    const parts = state.currentPath.split('/').filter(Boolean);

    let html = `
        <button
          class="px-2 py-1 rounded hover:bg-[var(--bg-card)] transition-colors text-[var(--fg)]"
          onclick="navigateTo('/')"
        >~</button>`;

    parts.forEach((part, i) => {
        const path = '/' + parts.slice(0, i + 1).join('/');
        html += `
          <svg class="w-4 h-4 text-[var(--fg-muted)] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
          <button
            class="px-2 py-1 rounded hover:bg-[var(--bg-card)] transition-colors font-mono text-sm truncate max-w-[150px]"
            onclick="navigateTo('${path}')"
          >${part}</button>`;
    });

    breadcrumbsEl.innerHTML = html;

    // Re-attach the global so inline onclick="" handlers in the HTML still work
    window.navigateTo = navigateTo;
}

// ---------- Stats bar ----------

export function renderStats(files) {
    const folders   = files.filter(f => f.type === 'folder').length;
    const items     = files.filter(f => f.type !== 'folder').length;
    const totalSize = files.reduce((acc, f) => acc + (f.size || 0), 0);

    statsBarEl.innerHTML = `
        <span class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
          ${folders} folders
        </span>
        <span class="text-[var(--border)]">|</span>
        <span>${items} files</span>
        <span class="text-[var(--border)]">|</span>
        <span>${formatBytes(totalSize)}</span>`;
}

// ---------- Top-level list dispatcher ----------

export function renderList(files) {
    if (files.length === 0) {
        fileListEl.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    if (state.viewMode === 'list') {
        renderListView(files);
    } else {
        renderGridView(files);
    }
}

// ---------- List view ----------

export function renderListView(files) {
    fileListEl.className = 'space-y-1';

    fileListEl.innerHTML = files.map((file, i) => {
        const fileType   = file.type === 'folder' ? 'folder' : getFileType(file.name);
        const typeConfig = FILE_TYPES[fileType];

        return `
          <a
            href="${file.path}"
            class="file-item flex items-center gap-4 px-4 py-3 rounded-lg cursor-pointer animate-fade-up group"
            style="animation-delay: ${i * 30}ms"
            data-name="${file.name}"
            data-type="${file.type}"
            oncontextmenu="showContextMenu(event, '${file.name}')"
            ${file.type === 'folder'
                ? `onclick="navigateTo('${file.navPath}'); return false;"`
                : `target="_blank" rel="noopener noreferrer"`}
          >
            <div class="flex-shrink-0" style="color: ${typeConfig.color}">
              ${getFileIcon(fileType)}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-mono text-sm truncate group-hover:text-[var(--accent)] transition-colors">
                ${highlightMatch(file.name, state.searchQuery)}
              </p>
            </div>
            <div class="text-sm text-[var(--fg-muted)] w-20 text-right hidden sm:block">
              ${file.size ? formatBytes(file.size) : '—'}
            </div>
            <div class="text-sm text-[var(--fg-muted)] w-28 text-right hidden md:block">
              ${formatDate(file.date)}
            </div>
            <div class="opacity-0 group-hover:opacity-100 transition-opacity">
              <svg class="w-4 h-4 text-[var(--fg-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010
                     2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"/>
              </svg>
            </div>
          </a>`;
    }).join('');
}

// ---------- Grid view ----------

export function renderGridView(files) {
    fileListEl.className = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3';

    fileListEl.innerHTML = files.map((file, i) => {
        const fileType   = file.type === 'folder' ? 'folder' : getFileType(file.name);
        const typeConfig = FILE_TYPES[fileType];

        const folderIcon = `<svg class="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
                            </svg>`;

        const fileIconEl = `<div class="w-10 h-10 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center">
                              ${getFileIcon(fileType)}
                            </div>`;

        return `
          <a
            href="${file.path}"
            class="file-item-grid p-4 rounded-xl border border-[var(--border)] cursor-pointer animate-fade-up group"
            style="animation-delay: ${i * 30}ms"
            data-name="${file.name}"
            data-type="${file.type}"
            oncontextmenu="showContextMenu(event, '${file.name}')"
            ${file.type === 'folder'
                ? `onclick="navigateTo('${file.navPath}'); return false;"`
                : `target="_blank" rel="noopener noreferrer"`}
          >
            <div class="mb-3" style="color: ${typeConfig.color}">
              ${fileType === 'folder' ? folderIcon : fileIconEl}
            </div>
            <p class="font-mono text-sm truncate group-hover:text-[var(--accent)] transition-colors mb-1">
              ${highlightMatch(file.name, state.searchQuery)}
            </p>
            <p class="text-xs text-[var(--fg-muted)]">
              ${file.size ? formatBytes(file.size) : formatDate(file.date)}
            </p>
          </a>`;
    }).join('');
}