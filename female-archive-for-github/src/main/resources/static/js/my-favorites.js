document.addEventListener('DOMContentLoaded', async () => {

    // 直接检查登录状态
    let userId = null;
    try {
        const meRes = await fetch('/api/auth/me');
        const meData = await meRes.json();
        if (!meData.loggedIn) {
            document.getElementById('favoritesList').innerHTML = '<div class="empty">请先登录后查看我的收藏</div>';
            return;
        }
        userId = meData.userId;
    } catch (err) {
        document.getElementById('favoritesList').innerHTML = '<div class="empty">请先登录后查看我的收藏</div>';
        return;
    }

    // 加载收藏列表
    loadFavorites();
});

async function loadFavorites() {
    const container = document.getElementById('favoritesList');
    try {
        const res = await fetch('/api/favorite/list');
        const result = await res.json();

        if (!result.success || !result.data || result.data.length === 0) {
            container.innerHTML = '<div class="empty">✨ 暂无收藏，去收藏一些内容吧</div>';
            return;
        }

        // 按类型分组
        const grouped = {
            person: [],
            event: [],
            health: []
        };

        result.data.forEach(fav => {
            if (grouped[fav.targetType]) {
                grouped[fav.targetType].push(fav);
            }
        });

        let html = '';

        // 人物
        if (grouped.person.length > 0) {
            html += `<h2 style="margin-top: 24px;">📌 人物 (${grouped.person.length})</h2>`;
            for (const fav of grouped.person) {
                const person = await fetchPerson(fav.targetId);
                if (person) {
                    html += `
                        <div class="favorite-card">
                            <div class="favorite-info">
                                <h3>${person.name}</h3>
                                <p>${person.summary || ''}</p>
                            </div>
                            <button class="unfavorite-btn" data-type="person" data-id="${fav.targetId}">取消收藏</button>
                        </div>
                    `;
                }
            }
        }

        // 时事
        if (grouped.event.length > 0) {
            html += `<h2 style="margin-top: 24px;">📰 时事 (${grouped.event.length})</h2>`;
            for (const fav of grouped.event) {
                const event = await fetchEvent(fav.targetId);
                if (event) {
                    html += `
                        <div class="favorite-card">
                            <div class="favorite-info">
                                <h3>${event.title}</h3>
                                <p>${event.summary || ''}</p>
                            </div>
                            <button class="unfavorite-btn" data-type="event" data-id="${fav.targetId}">取消收藏</button>
                        </div>
                    `;
                }
            }
        }

        // 健康
        if (grouped.health.length > 0) {
            html += `<h2 style="margin-top: 24px;">🌸 健康 (${grouped.health.length})</h2>`;
            for (const fav of grouped.health) {
                const health = await fetchHealth(fav.targetId);
                if (health) {
                    html += `
                        <div class="favorite-card">
                            <div class="favorite-info">
                                <h3>${health.title}</h3>
                                <p>${health.summary || ''}</p>
                            </div>
                            <button class="unfavorite-btn" data-type="health" data-id="${fav.targetId}">取消收藏</button>
                        </div>
                    `;
                }
            }
        }

        if (html === '') {
            container.innerHTML = '<div class="empty">✨ 暂无收藏，去收藏一些内容吧</div>';
        } else {
            container.innerHTML = html;
        }

        // 绑定取消收藏按钮
        document.querySelectorAll('.unfavorite-btn').forEach(btn => {
            btn.onclick = async () => {
                const type = btn.dataset.type;
                const id = btn.dataset.id;
                await unfavorite(type, id);
                loadFavorites(); // 重新加载
            };
        });

    } catch (err) {
        console.error('加载收藏失败:', err);
        container.innerHTML = '<div class="empty">加载失败，请刷新页面</div>';
    }
}

async function fetchPerson(id) {
    try {
        const res = await fetch(`/api/person/${id}`);
        return await res.json();
    } catch {
        return null;
    }
}

async function fetchEvent(id) {
    try {
        const res = await fetch(`/api/event/${id}`);
        return await res.json();
    } catch {
        return null;
    }
}

async function fetchHealth(id) {
    try {
        const res = await fetch(`/api/health/${id}`);
        return await res.json();
    } catch {
        return null;
    }
}

async function unfavorite(targetType, targetId) {
    try {
        const res = await fetch('/api/favorite/remove', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetType, targetId })
        });
        return await res.json();
    } catch (err) {
        console.error('取消收藏失败:', err);
    }
}