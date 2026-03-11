// 所有可配置项集中管理，方便后续修改
export const CONFIG = {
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