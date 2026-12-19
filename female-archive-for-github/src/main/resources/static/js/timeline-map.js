document.addEventListener('DOMContentLoaded', function() {

    let map = null;

    const viewMapBtn = document.getElementById('viewMapBtn');
    const viewTimelineBtn = document.getElementById('viewTimelineBtn');
    const mapView = document.getElementById('mapView');
    const timelineView = document.getElementById('timelineView');
    const sliceCanvas = document.getElementById('sliceCanvas');
    const sliceLoading = document.getElementById('sliceLoading');
    const sliceWindow = document.getElementById('sliceWindow');

    // ========== 时间线配置 ==========
    const MIN_YEAR = 1000;
    const MAX_YEAR = 2025;
    const YEAR_WIDTH = 5;  // 1年 = 5px，200年 = 1000px
    const TOTAL_WIDTH = (MAX_YEAR - MIN_YEAR) * YEAR_WIDTH;

    function yearToX(year) {
        return (year - MIN_YEAR) * YEAR_WIDTH;
    }

    // ========== 弹窗函数 ==========
    function showMovementEventModal(event) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modalBody');
        const closeModal = document.querySelector('.close-modal');

        modalBody.innerHTML = `
            <div style="padding: 8px 0;">
                <h2 style="color: #4a2c2c; margin-bottom: 8px;">${event.name}</h2>
                <p style="color: #8b6b5a; margin-bottom: 16px;">${event.year} 年</p>
                <p style="color: #5a4a3a; line-height: 1.6; margin-bottom: 20px;">${event.description || '暂无详情'}</p>
                ${event.url ? `<a href="${event.url}" target="_blank" style="color: #4a2c2c; text-decoration: none; border-top: 1px solid #f0e8e0; padding-top: 16px; display: inline-block;">📖 查看完整事件 →</a>` : ''}
            </div>
        `;
        modal.style.display = 'flex';

        if (closeModal) {
            closeModal.onclick = () => modal.style.display = 'none';
        }
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    }

    function showPersonModal(person) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modalBody');
        const closeModal = document.querySelector('.close-modal');

        modalBody.innerHTML = `
            <div style="padding: 8px 0;">
                <h2 style="color: #4a2c2c; margin-bottom: 8px;">${person.name}</h2>
                <p style="color: #5a4a3a; line-height: 1.6; margin-bottom: 20px;">${person.summary || '暂无简介'}</p>
                <a href="${person.url}" target="_blank" style="color: #4a2c2c; text-decoration: none; border-top: 1px solid #f0e8e0; padding-top: 16px; display: inline-block;">📖 查看完整档案 →</a>
            </div>
        `;
        modal.style.display = 'flex';

        if (closeModal) {
            closeModal.onclick = () => modal.style.display = 'none';
        }
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    }

    // ========== 时代弹窗 ==========
    async function showEraModal(era) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modalBody');
        const closeModal = document.querySelector('.close-modal');

        const [personsRes, eventsRes] = await Promise.all([
            fetch('/api/persons'),
            fetch('/api/movement/events')
        ]);
        const allPersons = await personsRes.json();
        const allEvents = await eventsRes.json();

        const eraPersons = allPersons.filter(p => {
            let year = p.birth;
            if (!year && p.era) {
                const match = p.era.match(/(\d{4})/);
                year = match ? parseInt(match[1]) : null;
            }
            return year && year >= era.start && year <= era.end;
        });

        const eraEvents = allEvents.filter(e => e.year >= era.start && e.year <= era.end);

        let personsHtml = '';
        if (eraPersons.length > 0) {
            personsHtml = `
                <div style="margin-bottom: 20px;">
                    <strong style="color: #4a2c2c;">✨ 本时代人物（${eraPersons.length}）</strong>
                    <ul style="margin-top: 8px; list-style: none; padding-left: 0;">
                        ${eraPersons.map(p => `<li style="padding: 4px 0;"><a href="/person.html?id=${p.id}" target="_blank" style="color: #8b3a3a;">${p.name}</a></li>`).join('')}
                    </ul>
                </div>
            `;
        } else {
            personsHtml = `<div style="margin-bottom: 20px;"><strong style="color: #4a2c2c;">✨ 本时代人物</strong><p style="color: #8b6b5a;">暂无收录</p></div>`;
        }

        let eventsHtml = '';
        if (eraEvents.length > 0) {
            eventsHtml = `
                <div>
                    <strong style="color: #4a2c2c;">🕊️ 本时代事件（${eraEvents.length}）</strong>
                    <ul style="margin-top: 8px; list-style: none; padding-left: 0;">
                        ${eraEvents.map(e => `<li style="padding: 4px 0;"><a href="#" onclick="window.showMovementEventModalById(${e.id}); return false;" style="color: #2c6e8b;">${e.title || e.name}（${e.year}）</a></li>`).join('')}
                    </ul>
                </div>
            `;
        } else {
            eventsHtml = `<div><strong style="color: #4a2c2c;">🕊️ 本时代事件</strong><p style="color: #8b6b5a;">暂无</p></div>`;
        }

        modalBody.innerHTML = `
            <div style="padding: 8px 0;">
                <h2 style="color: #4a2c2c; margin-bottom: 8px;">${era.name}（${era.start}-${era.end}）</h2>
                ${personsHtml}
                ${eventsHtml}
            </div>
        `;
        modal.style.display = 'flex';

        if (closeModal) {
            closeModal.onclick = () => modal.style.display = 'none';
        }
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    }

    async function showMovementEventModalById(eventId) {
        const res = await fetch('/api/movement/events');
        const events = await res.json();
        const event = events.find(e => e.id == eventId);
        if (event) {
            showMovementEventModal({
                name: event.title || event.name,
                year: event.year,
                description: event.summary || event.description,
                url: event.url || `/movement.html?id=${event.id}`
            });
        }
    }

    window.showMovementEventModal = showMovementEventModal;
    window.showMovementEventModalById = showMovementEventModalById;

    // ========== 加载数据 ==========
    async function loadTimelineData() {
        try {
            const [personsRes, eventsRes] = await Promise.all([
                fetch('/api/persons'),
                fetch('/api/movement/events')
            ]);
            const persons = await personsRes.json();
            const events = await eventsRes.json();

            const processedPersons = persons.map(p => ({
                id: p.id,
                name: p.name,
                birth: p.birth || extractYearFromEra(p.era),
                url: `/person.html?id=${p.id}`,
                summary: p.summary
            })).filter(p => p.birth);

            const processedEvents = events.map(e => ({
                id: e.id,
                name: e.title || e.name,
                year: e.year,
                url: e.url || `/movement.html?id=${e.id}`,
                description: e.summary || e.description
            })).filter(e => e.year);

            return { persons: processedPersons, events: processedEvents };
        } catch (err) {
            console.error('加载时间线数据失败:', err);
            return { persons: [], events: [] };
        }
    }

    function extractYearFromEra(era) {
        if (!era) return null;
        const match = era.match(/(\d{4})/);
        return match ? parseInt(match[1]) : null;
    }

    // ========== 渲染时间标尺 ==========
    function renderRuler() {
        const ruler = document.createElement('div');
        ruler.className = 'slice-ruler';
        ruler.style.width = TOTAL_WIDTH + 'px';
        ruler.style.position = 'relative';
        ruler.style.height = '70px';

        for (let year = MIN_YEAR; year <= MAX_YEAR; year += 50) {
            const x = yearToX(year);

            const tick = document.createElement('div');
            tick.style.position = 'absolute';
            tick.style.left = x + 'px';
            tick.style.bottom = '0';
            tick.style.width = '1px';
            tick.style.height = '16px';
            tick.style.backgroundColor = '#b8a888';
            ruler.appendChild(tick);

            const label = document.createElement('div');
            label.style.position = 'absolute';
            label.style.left = x + 'px';
            label.style.bottom = '20px';
            label.style.fontSize = '0.7rem';
            label.style.color = '#8b6b5a';
            label.style.transform = 'translateX(-50%)';
            label.textContent = year;
            ruler.appendChild(label);
        }

        return ruler;
    }

    // ========== 渲染人物 ==========
    function renderPersons(persons) {
        const row = document.createElement('div');
        row.className = 'slice-row-persons';
        row.style.width = TOTAL_WIDTH + 'px';
        row.style.position = 'relative';
        row.style.height = '80px';

        persons.forEach(person => {
            const x = yearToX(person.birth);

            const dot = document.createElement('div');
            dot.className = 'person-dot';
            dot.style.position = 'absolute';
            dot.style.left = x + 'px';
            dot.style.top = '28px';
            dot.style.width = '8px';
            dot.style.height = '8px';
            dot.style.backgroundColor = '#4a2c2c';
            dot.style.borderRadius = '50%';
            dot.style.cursor = 'pointer';
            dot.onclick = () => showPersonModal(person);
            row.appendChild(dot);

            const name = document.createElement('div');
            name.className = 'person-name';
            name.style.position = 'absolute';
            name.style.left = x + 'px';
            name.style.top = '42px';
            name.style.fontSize = '0.7rem';
            name.style.color = '#4a2c2c';
            name.style.whiteSpace = 'nowrap';
            name.style.transform = 'translateX(-50%)';
            name.style.cursor = 'pointer';
            name.textContent = person.name;
            name.onclick = () => showPersonModal(person);
            row.appendChild(name);
        });

        return row;
    }

    // ========== 渲染事件 ==========
    function renderEvents(events) {
        const row = document.createElement('div');
        row.className = 'slice-row-events';
        row.style.width = TOTAL_WIDTH + 'px';
        row.style.position = 'relative';
        row.style.height = '80px';

        events.forEach(event => {
            const x = yearToX(event.year);

            const diamond = document.createElement('div');
            diamond.className = 'event-diamond';
            diamond.style.position = 'absolute';
            diamond.style.left = x + 'px';
            diamond.style.top = '28px';
            diamond.style.width = '10px';
            diamond.style.height = '10px';
            diamond.style.backgroundColor = '#2c6e8b';
            diamond.style.transform = 'rotate(45deg)';
            diamond.style.cursor = 'pointer';
            diamond.onclick = () => window.location.href = event.url;
            row.appendChild(diamond);

            const name = document.createElement('div');
            name.className = 'event-name';
            name.style.position = 'absolute';
            name.style.left = x + 'px';
            name.style.top = '44px';
            name.style.fontSize = '0.65rem';
            name.style.color = '#2c6e8b';
            name.style.whiteSpace = 'nowrap';
            name.style.transform = 'translateX(-50%)';
            name.style.cursor = 'pointer';
            name.textContent = event.name;
            name.onclick = () => window.location.href = event.url;
            row.appendChild(name);
        });

        return row;
    }

    // ========== 渲染时代区间 ==========
    function renderEras() {
        const eras = [
            { name: "宋代", start: 960, end: 1279, color: "#e8d4b8" },
            { name: "元代", start: 1271, end: 1368, color: "#d4c4a8" },
            { name: "明代", start: 1368, end: 1644, color: "#c8b898" },
            { name: "清代", start: 1636, end: 1912, color: "#b8a888" },
            { name: "民国", start: 1912, end: 1949, color: "#a89878" },
            { name: "新中国", start: 1949, end: 2025, color: "#8a7a62" }
        ];

        const row = document.createElement('div');
        row.className = 'slice-row-eras';
        row.style.width = TOTAL_WIDTH + 'px';
        row.style.position = 'relative';
        row.style.height = '80px';

        eras.forEach(era => {
            const startX = yearToX(era.start);
            const endX = yearToX(era.end);
            const width = endX - startX;
            if (width <= 0) return;

            const block = document.createElement('div');
            block.className = 'era-block';
            block.style.position = 'absolute';
            block.style.left = startX + 'px';
            block.style.width = width + 'px';
            block.style.top = '15px';
            block.style.height = '50px';
            block.style.backgroundColor = era.color;
            block.style.borderRadius = '8px';
            block.style.opacity = '0.8';
            block.style.cursor = 'pointer';
            block.onclick = () => showEraModal(era);

            const label = document.createElement('div');
            label.style.position = 'absolute';
            label.style.top = '50%';
            label.style.left = '50%';
            label.style.transform = 'translate(-50%, -50%)';
            label.style.fontSize = '0.7rem';
            label.style.color = '#4a2c2c';
            label.textContent = era.name;
            block.appendChild(label);
            row.appendChild(block);
        });

        return row;
    }

    // ========== 渲染完整时间线 ==========
    async function renderTimeline() {
        if (sliceLoading) sliceLoading.style.display = 'block';

        const data = await loadTimelineData();

        if (sliceLoading) sliceLoading.style.display = 'none';
        if (!sliceCanvas) return;

        sliceCanvas.style.width = TOTAL_WIDTH + 'px';
        sliceCanvas.innerHTML = '';

        sliceCanvas.appendChild(renderRuler());
        sliceCanvas.appendChild(renderPersons(data.persons));
        sliceCanvas.appendChild(renderEvents(data.events));
        sliceCanvas.appendChild(renderEras());

        if (sliceWindow) {
            const targetScroll = yearToX(1900) - 200;
            setTimeout(() => {
                sliceWindow.scrollLeft = Math.max(0, targetScroll);
            }, 100);
        }
    }

    // ========== 地图初始化 ==========
    async function initMap() {
        const res = await fetch('/api/map/persons');
        const women = await res.json();

        if (map) map.remove();
        map = L.map('map', { backgroundColor: '#f5f0eb' }).setView([35, 105], 4);
        L.tileLayer('https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}', {
            attribution: '© 高德地图',
            maxZoom: 18
        }).addTo(map);

        women.forEach(w => {
            if (w.latitude && w.longitude) {
                L.marker([w.latitude, w.longitude])
                    .addTo(map)
                    .bindPopup(`<b>${w.name}</b><br><a href="/person.html?id=${w.id}" target="_blank">查看详情 →</a>`);
            }
        });

        setTimeout(() => map.invalidateSize(), 100);
    }

    // ========== 视图切换 ==========
    viewMapBtn.onclick = () => {
        mapView.classList.add('active');
        timelineView.classList.remove('active');
        viewMapBtn.classList.add('active');
        viewTimelineBtn.classList.remove('active');
        if (!map) initMap();
        else setTimeout(() => map.invalidateSize(), 100);
    };

    viewTimelineBtn.onclick = () => {
        mapView.classList.remove('active');
        timelineView.classList.add('active');
        viewMapBtn.classList.remove('active');
        viewTimelineBtn.classList.add('active');
        renderTimeline();
    };

    // ========== 启动 ==========
    const url = new URLSearchParams(location.search);
    if (url.get('view') === 'timeline') {
        viewTimelineBtn.click();
    } else {
        viewMapBtn.click();
    }
});