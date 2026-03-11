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
}

