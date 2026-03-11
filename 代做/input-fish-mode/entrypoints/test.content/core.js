import { CONFIG } from './config.js';
import { state } from './state.js';
import { saveState } from './utils.js';

// 初始化小说内容（分割行、计算总页数）
export const initContent = () => {
    state.contentLines = state.novelContent.split(/\r?\n/).filter(line => line.trim() !== '');
    state.totalPages = Math.ceil(state.contentLines.length / CONFIG.pageLines);
    if (state.currentPage >= state.totalPages) state.currentPage = 0;
    renderPage();
};

// 渲染当前页内容
export const renderPage = () => {
    if (!state.overlay) return;

    const start = state.currentPage * CONFIG.pageLines;
    const end = start + CONFIG.pageLines;
    const pageContent = state.contentLines.slice(start, end).join('\n');

    state.overlay.value = `${pageContent}\n\n--- 第 ${state.currentPage + 1} / ${state.totalPages} 页 ---`;
    state.overlay.scrollTop = 0; // 翻页后滚动到顶部
    saveState();
};

// 切换阅读模式/正常模式
export const toggleMode = () => {
    state.isActive = !state.isActive;
    if (state.isActive) {
        syncOverlayStyle();
        state.overlay.style.display = 'block';
        setTimeout(() => {
            state.overlay.focus();
            state.overlay.selectionStart = 0;
            state.overlay.selectionEnd = 0;
        }, 10);
        renderPage();
    } else {
        state.overlay.style.display = 'none';
        state.originalTextarea.focus();
    }
};

// 同步模拟输入框样式（和原输入框保持一致）
export const syncOverlayStyle = () => {
    if (!state.originalTextarea || !state.overlay) return;

    const rect = state.originalTextarea.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(state.originalTextarea);

    state.overlay.style.position = 'fixed';
    state.overlay.style.top = `${rect.top + window.scrollY}px`;
    state.overlay.style.left = `${rect.left + window.scrollX}px`;
    state.overlay.style.width = `${rect.width}px`;
    state.overlay.style.height = state.isActive ? CONFIG.lockHeight : `${rect.height}px`;
    state.overlay.style.zIndex = '999999';
    state.overlay.style.boxSizing = 'border-box';

    state.overlay.style.fontSize = computedStyle.fontSize;
    state.overlay.style.fontFamily = computedStyle.fontFamily;
    state.overlay.style.padding = computedStyle.padding;
    state.overlay.style.border = computedStyle.border;
    state.overlay.style.borderRadius = computedStyle.borderRadius;
    state.overlay.style.backgroundColor = '#ffffff';
    state.overlay.style.color = '#000000';
    state.overlay.style.resize = 'none';
    state.overlay.style.lineHeight = '1.5';
};