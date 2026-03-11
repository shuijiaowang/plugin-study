// 全局共享状态，所有文件通过导入使用
export const state = {
    isActive: false,               // 阅读模式激活状态
    keyPressCount: 0,              // 连续触发键按压次数
    lastKeyTime: 0,                // 上次按下触发键的时间戳
    novelContent: '',              // 小说全文内容
    contentLines: [],              // 按行分割的小说内容
    currentPage: 0,                // 当前页码
    totalPages: 0,                 // 总页数
    originalTextarea: null,        // 原输入框DOM
    overlay: null,                 // 阅读模式模拟输入框
    uploadBtn: null,               // 上传按钮DOM
    fileInput: null,               // 文件选择器DOM
    db: null                       // IndexedDB 实例
};