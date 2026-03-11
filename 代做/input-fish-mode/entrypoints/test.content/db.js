import { CONFIG } from './config.js';
import { state } from './state.js';

// 打开/创建数据库
export const openDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(CONFIG.dbName, CONFIG.dbVersion);

        // 数据库升级（首次创建）
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(CONFIG.storeName)) {
                const store = db.createObjectStore(CONFIG.storeName, { keyPath: 'id' });
                store.add({ id: 1, novelContent: '', currentPage: 0 });
            }
        };

        request.onsuccess = (e) => {
            state.db = e.target.result;
            resolve(state.db);
        };

        request.onerror = (e) => {
            reject(`数据库打开失败: ${e.target.error}`);
        };

        request.onblocked = () => {
            reject('数据库被占用，请关闭其他标签页后重试');
        };
    });
};

// 读取数据
export const readDB = () => {
    return new Promise((resolve, reject) => {
        if (!state.db) {
            reject('数据库未初始化');
            return;
        }

        const transaction = state.db.transaction([CONFIG.storeName], 'readonly');
        const store = transaction.objectStore(CONFIG.storeName);
        const request = store.get(1);

        request.onsuccess = (e) => {
            resolve(e.target.result || { id: 1, novelContent: '', currentPage: 0 });
        };

        request.onerror = (e) => {
            reject(`读取数据失败: ${e.target.error}`);
        };
    });
};

// 保存数据
export const saveDB = (data) => {
    return new Promise((resolve, reject) => {
        if (!state.db) {
            reject('数据库未初始化');
            return;
        }

        const transaction = state.db.transaction([CONFIG.storeName], 'readwrite');
        const store = transaction.objectStore(CONFIG.storeName);
        const request = store.put({ id: 1, ...data });

        request.onsuccess = () => {
            resolve('数据保存成功');
        };

        request.onerror = (e) => {
            reject(`保存数据失败: ${e.target.error}`);
        };
    });
};