// 全局语言管理 - 本站固定中文
// （原双语切换功能已移除，统一使用中文）

// 始终返回中文
function getGlobalLang() {
    return 'cn';
}

// 保留 set 接口以兼容各页面残留调用，但不再改变语言
function setGlobalLang(lang) {
    // 固定中文，不做任何切换
}

// 导出到全局
window.lang = {
    get: getGlobalLang,
    set: setGlobalLang
};
