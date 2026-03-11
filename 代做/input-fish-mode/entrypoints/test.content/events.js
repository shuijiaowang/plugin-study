import { CONFIG } from './config.js';
import { state } from './state.js';
import { toggleMode, renderPage } from './core.js';

// 按键触发处理（空格切换模式、翻页）
export const handleKeyTrigger = (e) => {
    const now = Date.now();

    // 处理空格连击切换模式
    if (e.key === CONFIG.triggerKey) {
        e.preventDefault();
        if (now - state.lastKeyTime > 500) {
            state.keyPressCount = 0;
        }
        state.keyPressCount++;
        state.lastKeyTime = now;

        if (state.keyPressCount === CONFIG.triggerTimes) {
            toggleMode();
            state.keyPressCount = 0;
        }
        return;
    }

    // 非空格按键重置计数
    state.keyPressCount = 0;

    // 阅读模式下处理翻页键
    if (state.isActive) {
        if (e.key === CONFIG.prevPageKey || e.key === 'ArrowLeft') {
            e.preventDefault();
            if (state.currentPage > 0) {
                state.currentPage--;
                renderPage();
            }
        } else if (e.key === CONFIG.nextPageKey || e.key === 'ArrowRight') {
            e.preventDefault();
            if (state.currentPage < state.totalPages - 1) {
                state.currentPage++;
                renderPage();
            }
        }
    }
};

// 文件上传处理
export const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
        state.novelContent = event.target.result;
        state.currentPage = 0;
        initContent(); // 需导入core.js的initContent
        await saveState();
        alert(`上传成功！共 ${state.totalPages} 页`);
        if (!state.isActive) toggleMode();
    };
    reader.readAsText(file);
};