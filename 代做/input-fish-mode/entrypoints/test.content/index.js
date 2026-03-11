import {bindEvents} from "./dom.js";

export default defineContentScript({
    matches: ['<all_urls>'],
    main() {
        console.log('Hello content.');

        //content-script/
        // ├── main.js          # 入口文件（核心启动）
        // ├── config.js        # 配置常量（可配置项集中管理）
        // ├── state.js         # 全局状态管理（共享状态）
        // ├── db.js            # IndexedDB 封装（数据存储层）
        // ├── utils.js         # 工具函数（状态保存/加载）
        // ├── core.js          # 核心业务逻辑（阅读模式核心功能）
        // ├── events.js        # 事件处理（按键、上传等事件）
        // └── dom.js           # DOM 操作（元素创建/绑定/等待）
        //写个延迟三秒执行
        // 初始化入口
        const init = async () => {
            createElements();
            waitForTextarea(async () => {
                await loadState();
                bindEvents();
                console.log('📖 小说阅读器已启动（IndexedDB 存储）。连按 3 次空格切换模式。PageUp/← 上一页，PageDown/→ 下一页。');
            });
        };
        setTimeout(() => {
            console.log("莎莎撒谎");
            init();
        }, 3000);
        //浏览器F12的console就能执行
        //正常输入模式，三次空格进入阅读小说模式，再三次空格回到正常输入模式
        (function() {
            // ================= 配置 =================
            const CONFIG = {
                lockHeight: '100px',          // 阅读模式固定高度
                triggerKey: ' ',               // 触发键（空格）
                triggerTimes: 3,               // 触发次数
                pageLines: 15,                 // 每页显示行数
                dbName: 'NovelReaderDB',       // IndexedDB 数据库名
                storeName: 'NovelData',        // 对象仓库名
                dbVersion: 1,                  // 数据库版本
                prevPageKey: 'PageUp',         // 上一页按键
                nextPageKey: 'PageDown'        // 下一页按键
            };

            // ================= 状态管理 =================
            const state = {
                isActive: false,               // 阅读模式激活状态：true-已激活，false-未激活
                keyPressCount: 0,              // 连续触发键（空格）的按压次数（用于检测连击）
                lastKeyTime: 0,                // 上次按下触发键的时间戳（毫秒），用于判断是否为连续按键
                novelContent: '',              // 存储上传的小说全文内容（仅在内存中）
                contentLines: [],              // 小说内容按换行符分割后的行数组（过滤空行）
                currentPage: 0,                // 当前阅读的页码（从0开始计数）
                totalPages: 0,                 // 小说内容分页后的总页数
                originalTextarea: null,        // 页面中原有的目标输入框DOM元素
                overlay: null,                 // 自定义的阅读模式模拟输入框
                uploadBtn: null,               // 页面右下角的小说上传按钮DOM元素
                fileInput: null,               // 隐藏的文件选择器DOM元素
                db: null                       // IndexedDB 数据库实例
            };

            // ================= IndexedDB 封装 =================
            // 打开/创建数据库
            const openDB = () => {
                return new Promise((resolve, reject) => {
                    const request = indexedDB.open(CONFIG.dbName, CONFIG.dbVersion);

                    // 数据库升级（首次创建）
                    request.onupgradeneeded = (e) => {
                        const db = e.target.result;
                        // 创建对象仓库，主键为 id
                        if (!db.objectStoreNames.contains(CONFIG.storeName)) {
                            const store = db.createObjectStore(CONFIG.storeName, { keyPath: 'id' });
                            // 初始化默认数据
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
            const readDB = () => {
                return new Promise((resolve, reject) => {
                    if (!state.db) {
                        reject('数据库未初始化');
                        return;
                    }

                    const transaction = state.db.transaction([CONFIG.storeName], 'readonly');
                    const store = transaction.objectStore(CONFIG.storeName);
                    const request = store.get(1); // 固定id=1存储小说数据

                    request.onsuccess = (e) => {
                        resolve(e.target.result || { id: 1, novelContent: '', currentPage: 0 });
                    };

                    request.onerror = (e) => {
                        reject(`读取数据失败: ${e.target.error}`);
                    };
                });
            };

            // 保存数据
            const saveDB = (data) => {
                return new Promise((resolve, reject) => {
                    if (!state.db) {
                        reject('数据库未初始化');
                        return;
                    }

                    const transaction = state.db.transaction([CONFIG.storeName], 'readwrite');
                    const store = transaction.objectStore(CONFIG.storeName);
                    const request = store.put({ id: 1, ...data }); // 覆盖id=1的数据

                    request.onsuccess = () => {
                        resolve('数据保存成功');
                    };

                    request.onerror = (e) => {
                        reject(`保存数据失败: ${e.target.error}`);
                    };
                });
            };

            // ================= 工具函数（替换 localStorage） =================
            const saveState = async () => {
                try {
                    await saveDB({
                        novelContent: state.novelContent,
                        currentPage: state.currentPage
                    });
                } catch (e) {
                    console.error('保存数据失败', e);
                }
            };

            const loadState = async () => {
                try {
                    await openDB(); // 先打开数据库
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

            // ================= 核心逻辑（无改动） =================
            const initContent = () => {
                state.contentLines = state.novelContent.split(/\r?\n/).filter(line => line.trim() !== '');
                state.totalPages = Math.ceil(state.contentLines.length / CONFIG.pageLines);
                if (state.currentPage >= state.totalPages) state.currentPage = 0;
                renderPage();
            };

            const renderPage = () => {
                if (!state.overlay) return;

                const start = state.currentPage * CONFIG.pageLines;
                const end = start + CONFIG.pageLines;
                const pageContent = state.contentLines.slice(start, end).join('\n');

                state.overlay.value = `${pageContent}\n\n--- 第 ${state.currentPage + 1} / ${state.totalPages} 页 ---`;
                // 【修改点1】翻页后强制滚动到文本顶部
                state.overlay.scrollTop = 0;
                saveState();
            };

            const toggleMode = () => {
                state.isActive = !state.isActive;
                if (state.isActive) {
                    syncOverlayStyle();
                    state.overlay.style.display = 'block';
                    // 修复：使用 setTimeout 确保 DOM 渲染完后聚焦
                    setTimeout(() => {
                        state.overlay.focus();
                        // 可选：聚焦后将光标移到文本开头
                        state.overlay.selectionStart = 0;
                        state.overlay.selectionEnd = 0;
                    }, 10);
                    renderPage();
                } else {
                    state.overlay.style.display = 'none';
                    state.originalTextarea.focus();
                }
            };

            const syncOverlayStyle = () => {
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

            // ================= 事件处理（无改动） =================
            const handleKeyTrigger = (e) => {
                const now = Date.now();

                // 1. 优先处理：连击空格切换模式
                if (e.key === CONFIG.triggerKey) {
                    // 阻止空格默认行为（防止在原输入框打出一堆空格）
                    e.preventDefault();

                    // 连击计时逻辑
                    if (now - state.lastKeyTime > 500) {
                        state.keyPressCount = 0;
                    }
                    state.keyPressCount++;
                    state.lastKeyTime = now;

                    if (state.keyPressCount === CONFIG.triggerTimes) {
                        toggleMode();
                        state.keyPressCount = 0;
                    }
                    return; // 空格处理完毕，直接退出
                }

                // 2. 如果按的不是空格，重置连击计数
                state.keyPressCount = 0;

                // 3. 只有在阅读模式下，才处理翻页键
                if (state.isActive) {
                    // 【修改点2】新增左右方向键支持：←（上一页）、→（下一页）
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
                    // 注意：这里不再拦截 ArrowUp/ArrowDown，让光标自由移动
                }
            };

            const handleFileUpload = (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = async (event) => {
                    state.novelContent = event.target.result;
                    state.currentPage = 0;
                    initContent();
                    await saveState(); // 改用异步保存
                    alert(`上传成功！共 ${state.totalPages} 页`);
                    if (!state.isActive) toggleMode();
                };
                reader.readAsText(file);
            };

            // ================= 初始化 DOM（无改动） =================
            const createElements = () => {
                // 1. 模拟层
                state.overlay = document.createElement('textarea');
                state.overlay.style.display = 'none';
                // state.overlay.readOnly = true; // 保持只读，防止修改内容，但允许聚焦和移动光标
                document.body.appendChild(state.overlay);

                // 2. 文件上传
                state.fileInput = document.createElement('input');
                state.fileInput.type = 'file';
                state.fileInput.accept = '.txt';
                state.fileInput.style.display = 'none';
                document.body.appendChild(state.fileInput);

                // 3. 按钮
                state.uploadBtn = document.createElement('button');
                state.uploadBtn.innerText = '📖';
                state.uploadBtn.style.position = 'fixed';
                state.uploadBtn.style.bottom = '20px';
                state.uploadBtn.style.right = '20px';
                state.uploadBtn.style.zIndex = '999999';
                state.uploadBtn.style.padding = '10px 20px';
                state.uploadBtn.style.color = 'white';
                state.uploadBtn.style.border = 'none';
                state.uploadBtn.style.borderRadius = '5px';
                state.uploadBtn.style.cursor = 'pointer';
                state.uploadBtn.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
                document.body.appendChild(state.uploadBtn);
            };

            const bindEvents = () => {
                document.addEventListener('keydown', handleKeyTrigger, true);
                state.uploadBtn.addEventListener('click', () => state.fileInput.click());
                state.fileInput.addEventListener('change', handleFileUpload);

                window.addEventListener('resize', () => {
                    if (state.isActive) syncOverlayStyle();
                });
            };

            const waitForTextarea = (callback) => {
                const selector = 'textarea[data-testid="chat_input_input"]';
                const checkInterval = setInterval(() => {
                    const el = document.querySelector(selector);
                    if (el) {
                        clearInterval(checkInterval);
                        state.originalTextarea = el;
                        callback();
                    }
                }, 500);
            };

            // ================= 启动（调整为异步） =================
            const init = async () => {
                createElements();
                waitForTextarea(async () => {
                    await loadState(); // 异步加载数据
                    bindEvents();
                    console.log('📖 小说阅读器已启动（IndexedDB 存储）。连按 3 次空格切换模式。PageUp/← 上一页，PageDown/→ 下一页。');
                });
            };

            init();
        })();

    },
});

