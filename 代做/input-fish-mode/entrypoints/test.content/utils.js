import { saveDB } from './db.js';
import { openDB, readDB } from './db.js';
import { state } from './state.js';
import { initContent } from './core.js'; // 循环导入需注意执行顺序

// 保存状态到IndexedDB
export const saveState = async () => {
    try {
        await saveDB({
            novelContent: state.novelContent,
            currentPage: state.currentPage
        });
    } catch (e) {
        console.error('保存数据失败', e);
    }
};

// 从IndexedDB加载状态
export const loadState = async () => {
    try {
        await openDB();
        const data = await readDB();
        state.novelContent = data.novelContent || '';
        state.currentPage = data.currentPage || 0;
        if (state.novelContent) {
            initContent();
        }
    } catch (e) {
        console.error('加载数据失败', e);
    }
};