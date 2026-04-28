// =============================================================================
// state.js — Central mutable application state
//
// All modules import this object directly. Mutations are done by assigning to
// its properties (e.g. state.currentPath = '/docs') so every module always
// reads the latest value without needing separate getter/setter boilerplate.
// =============================================================================

const state = {
    currentPath:  '/',
    viewMode:     'list',
    sortBy:       'name',
    searchQuery:  '',
    selectedFile: null,
    allFiles:     [],
};

export default state;
