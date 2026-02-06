import {defineBackground, storage} from "#imports";
import AutoOpenBackgroundDevtools from "../utils/Chrome_AutoOpenBackgroundDevtools.js";


export default defineBackground(async () => {
    console.log("Background script started")
    const currentValue = await counter.getValue();
    await counter.setValue(currentValue + 1);
    await setBackgroundJS();
});
const counter = storage.defineItem('local:counter', {
    fallback: 0,
});

//统一注册
async function setBackgroundJS() {

    await AutoOpenBackgroundDevtools();// 扩展启动后，只执行一次：自动打开 Service Worker 控制台
    listener()
}

function listener(){
    // 监听快捷键触发事件（与manifest中commands的唯一标识一致！）
    browser.commands.onCommand.addListener(async (command) => {
        // 判断是否是我们注册的替换文本快捷键
        if (command === 'replace-selected-text') {
            console.log("监听到Ctrl+R")
        }
    });
    // 扩展启动时，注册自定义右键菜单（仅执行一次）
    browser.contextMenus.create({
        id: 'custom-copy-selection', // 菜单唯一ID，用于后续判断点击的是哪个菜单
        title: '自定义复制选中内容', // 右键显示的菜单文字，支持%s替换为选中的文本（如：复制"%s"到笔记）
        contexts: ['selection'], // 关键：仅当选中页面内容时，才显示该右键菜单
        // icons: { "16": "icons/icon-16.png" }, // 可选，给菜单加小图标，需在public/icons下放图标
    });
    // 监听右键菜单的点击事件
    browser.contextMenus.onClicked.addListener((info, tab,a,b,c) => {
        // 通过menuItemId判断点击的是我们的自定义菜单
        if (info.menuItemId === 'custom-copy-selection') {
            // 核心：info.selectionText 获取用户选中的页面文本
            console.log("触发点击事件","info",info,"tab",tab)
        }
    });



}


