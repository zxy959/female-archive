// 全局语言管理

// 获取当前语言
function getGlobalLang() {
    return localStorage.getItem('globalLang') || 'cn';
}

// 设置语言并刷新页面
function setGlobalLang(lang) {
    localStorage.setItem('globalLang', lang);
    location.reload();
}

// 导出到全局
window.lang = {
    get: getGlobalLang,
    set: setGlobalLang
};