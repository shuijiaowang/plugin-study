import {defineConfig} from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
    modules: ['@wxt-dev/module-vue'],
    manifest: {
        //https://developer.chrome.com/docs/extensions/reference/permissions-list?hl=zh-cn //包括哪些权限
        permissions: ['storage', 'webRequest', "debugger", "commands", "tabs","contextMenus","clipboardWrite"],
        web_accessible_resources: [],
        commands: {
            "replace-selected-text": {
                suggested_key: {
                    default: 'Ctrl+R', // 兜底：Linux/ChromeOS
                    mac: 'Command+R',  // Mac 专属
                },
                description: '将页面中选中的文本替换为指定内容',
                global: false
            }
        }
    },
});