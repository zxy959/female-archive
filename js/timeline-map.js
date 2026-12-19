document.addEventListener('DOMContentLoaded', function () {

    let map = null;
    let currentMarkers = [];
    let allWomen = [];
    let timelineData = null;

    // 时间范围：从 1000 年到 2026 年
    const MIN_YEAR = 1000;
    const MAX_YEAR = 2026;
    const YEAR_WIDTH = 5; // 1年 = 5px，200年 = 1000px
    const TOTAL_WIDTH = (MAX_YEAR - MIN_YEAR) * YEAR_WIDTH;

    const viewMapBtn = document.getElementById('viewMapBtn');
    const viewTimelineBtn = document.getElementById('viewTimelineBtn');
    const mapView = document.getElementById('mapView');
    const timelineView = document.getElementById('timelineView');
    const sliceLoading = document.getElementById('sliceLoading');
    const sliceCanvas = document.getElementById('sliceCanvas');
    const sliceWindow = document.getElementById('sliceWindow');

    const urlParams = new URLSearchParams(window.location.search);
    const defaultView = urlParams.get('view');

    function yearToX(year) {
        return (year - MIN_YEAR) * YEAR_WIDTH;
    }

    function switchView(view) {
        if (view === 'map') {
            mapView.classList.add('active');
            timelineView.classList.remove('active');
            viewMapBtn.classList.add('active');
            viewTimelineBtn.classList.remove('active');
            if (!map && allWomen.length > 0) {
                initMap();
            } else if (map) {
                setTimeout(() => map.invalidateSize(), 200);
            }
        } else {
            mapView.classList.remove('active');
            timelineView.classList.add('active');
            viewMapBtn.classList.remove('active');
            viewTimelineBtn.classList.add('active');

            if (timelineData) {
                renderTimeline();
            } else {
                const checkInterval = setInterval(() => {
                    if (timelineData) {
                        clearInterval(checkInterval);
                        renderTimeline();
                    }
                }, 100);
            }
        }
    }

    if (defaultView === 'timeline') {
        switchView('timeline');
    } else {
        switchView('map');
    }

    viewMapBtn.addEventListener('click', () => switchView('map'));
    viewTimelineBtn.addEventListener('click', () => switchView('timeline'));

    function loadMapData() {
        return fetch('data/women_full.json')
            .then(res => res.json())
            .catch(() => []);
    }

    function loadTimelineData() {
        return fetch('data/timeline.json')
            .then(res => res.json())
            .then(data => { timelineData = data; return data; })
            .catch(err => { console.error('加载失败:', err); return null; });
    }

    // 弹窗函数
    function showPersonModal(person) {
        const lifeSpan = person.death ? `${person.birth}-${person.death}` : `${person.birth}-至今`;
        modalBody.innerHTML = `
            <div class="person-modal">
                <h3>${person.name}</h3>
                <div class="event-year">${lifeSpan}</div>
                <p class="person-summary">${person.summary || '暂无简介'}</p>
                <div class="modal-footer-btn">
                    <button class="btn-modal" id="gotoPersonBtn">📖 查看完整档案</button>
                </div>
            </div>
        `;
        modal.style.display = 'flex';
        document.getElementById('gotoPersonBtn')?.addEventListener('click', () => {
            window.location.href = person.url;
        });
    }

    function showEventModal(event) {
        modalBody.innerHTML = `
            <div class="event-modal">
                <h3>${event.name}</h3>
                <div class="event-year">${event.year}</div>
                <p class="event-description">${event.description || '暂无详情'}</p>
                <div class="modal-footer-btn">
                    <button class="btn-modal" id="gotoEventBtn">📖 查看详情</button>
                </div>
            </div>
        `;
        modal.style.display = 'flex';
        document.getElementById('gotoEventBtn')?.addEventListener('click', () => {
            window.location.href = event.url;
        });
    }

    function showEraModal(era) {
        const persons = timelineData.persons.filter(p => p.era === era.name);
        const events = timelineData.events.filter(e => e.era === era.name);

        const personsHtml = persons.map(p => {
            const lifeSpan = p.death ? `${p.birth}-${p.death}` : `${p.birth}-至今`;
            return `<li><a href="${p.url}" target="_blank">${p.name}（${lifeSpan}）</a></li>`;
        }).join('');

        const eventsHtml = events.map(e =>
            `<li><a href="${e.url}" target="_blank">${e.name}（${e.year}）</a></li>`
        ).join('');

        modalBody.innerHTML = `
            <div class="era-modal">
                <h3>${era.name}（${era.start}-${era.endText || era.end}）</h3>
                <div class="modal-section">
                    <strong>✨ 本时代人物</strong>
                    <ul>${personsHtml || '<li>暂无收录</li>'}</ul>
                </div>
                <div class="modal-section">
                    <strong>🕊️ 本时代事件</strong>
                    <ul>${eventsHtml || '<li>暂无</li>'}</ul>
                </div>
            </div>
        `;
        modal.style.display = 'flex';
    }

    // 渲染时间标尺
    function renderRuler() {
        const ruler = document.createElement('div');
        ruler.className = 'slice-ruler';
        ruler.style.width = TOTAL_WIDTH + 'px';
        ruler.style.position = 'relative';

        for (let year = MIN_YEAR; year <= MAX_YEAR; year += 10) {
            const x = yearToX(year);
            const isLarge = year % 50 === 0;

            const tick = document.createElement('div');
            tick.className = `ruler-tick ${isLarge ? 'ruler-tick-large' : 'ruler-tick-small'}`;
            tick.style.left = x + 'px';
            ruler.appendChild(tick);

            if (isLarge) {
                const yearMark = document.createElement('div');
                yearMark.className = 'ruler-year';
                yearMark.style.left = x + 'px';
                yearMark.textContent = year;
                ruler.appendChild(yearMark);
            }

            if (year % 100 === 0) {
                const centuryMark = document.createElement('div');
                centuryMark.className = 'ruler-century';
                centuryMark.style.left = x + 'px';
                centuryMark.textContent = Math.floor(year / 100) + '世纪';
                ruler.appendChild(centuryMark);
            }
        }

        return ruler;
    }

    // 渲染人物
    function renderPersons() {
        const row = document.createElement('div');
        row.className = 'slice-row-persons';
        row.style.width = TOTAL_WIDTH + 'px';
        row.style.position = 'relative';

        timelineData.persons.forEach(person => {
            const x = yearToX(person.birth);

            const lifeSpan = person.death ? `${person.birth}-${person.death}` : `${person.birth}-至今`;
            const dot = document.createElement('div');
            dot.className = 'person-dot';
            dot.style.left = x + 'px';
            dot.title = `${person.name}（${lifeSpan}）`;
            dot.onclick = () => showPersonModal(person);
            row.appendChild(dot);
        });

        return row;
    }

    // 渲染事件
    function renderEvents() {
        const row = document.createElement('div');
        row.className = 'slice-row-events';
        row.style.width = TOTAL_WIDTH + 'px';
        row.style.position = 'relative';

        timelineData.events.forEach(event => {
            const x = yearToX(event.year);

            const diamond = document.createElement('div');
            diamond.className = 'event-diamond';
            diamond.style.left = x + 'px';
            diamond.title = `${event.name}（${event.year}）`;
            diamond.onclick = () => showEventModal(event);
            row.appendChild(diamond);
        });

        return row;
    }

    // 渲染时代
    function renderEras() {
        const row = document.createElement('div');
        row.className = 'slice-row-eras';
        row.style.width = TOTAL_WIDTH + 'px';
        row.style.position = 'relative';

        timelineData.eras.forEach(era => {
            const startX = yearToX(era.start);
            const endX = yearToX(era.end);
            const width = endX - startX;
            if (width <= 0) return;

            const block = document.createElement('div');
            block.className = 'era-block';
            block.style.left = startX + 'px';
            block.style.width = width + 'px';
            block.style.backgroundColor = era.color || '#d4c4a8';
            block.onclick = () => showEraModal(era);

            const label = document.createElement('div');
            label.className = 'era-label';
            label.textContent = era.name;
            block.appendChild(label);
            row.appendChild(block);
        });

        return row;
    }

    function renderTimeline() {
        if (!timelineData) return;

        sliceLoading.style.display = 'none';
        sliceCanvas.style.width = TOTAL_WIDTH + 'px';
        sliceCanvas.style.position = 'relative';
        sliceCanvas.innerHTML = '';

        // 时间标尺
        sliceCanvas.appendChild(renderRuler());

        // 人物
        sliceCanvas.appendChild(renderPersons());

        // 事件
        sliceCanvas.appendChild(renderEvents());

        // 时代
        sliceCanvas.appendChild(renderEras());

        // 默认滚动到 1800 年附近
        if (sliceWindow) {
            const targetScroll = yearToX(1800) - 200;
            setTimeout(() => {
                sliceWindow.scrollLeft = Math.max(0, targetScroll);
            }, 100);
        }
    }

    function initMap() {
        const mapContainer = document.getElementById('map');
        if (!mapContainer) return;
        if (map) { map.remove(); map = null; currentMarkers = []; }
        map = L.map('map', { backgroundColor: '#f5f0eb' }).setView([35, 105], 4);
        // 多子域轮换，避免单节点限流导致瓦片加载失败（地图出现空洞/一块一块）
        L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}', {
            subdomains: ['1', '2', '3', '4'],
            attribution: '© 高德地图',
            maxZoom: 18,
            crossOrigin: true,
            updateWhenZooming: false,
            keepBuffer: 4
        }).addTo(map);

        allWomen.forEach(woman => {
            if (woman.latitude && woman.longitude) {
                const lat = parseFloat(woman.latitude);
                const lng = parseFloat(woman.longitude);
                if (isNaN(lat) || isNaN(lng)) return;

                // 人物文字（不显示名字标题，用文字写明该地点的人物）
                const personText = `${woman.name}（${woman.year}）— ${woman.summaryShort}`;
                const personLink = `<a href="${woman.detailUrl}" target="_blank">查看人物 →</a>`;

                // 该地点关联的事件文字
                let eventBlock = '';
                if (woman.events && woman.events.length > 0) {
                    const eventLines = woman.events.map(e =>
                        `<li>${e.name}（${e.year}）<a href="${e.url}" target="_blank"> 查看详情 →</a></li>`
                    ).join('');
                    eventBlock = `<div class="map-popup-events"><strong>相关事件</strong><ul>${eventLines}</ul></div>`;
                } else {
                    eventBlock = `<div class="map-popup-events"><strong>相关事件</strong><p>暂无收录</p></div>`;
                }

                const popupContent = `
                    <div class="map-popup">
                        <div class="map-popup-person"><strong>人物</strong><p>${personText}</p>${personLink}</div>
                        ${eventBlock}
                    </div>
                `;
                const marker = L.marker([lat, lng]).addTo(map);
                marker.bindPopup(popupContent);
                currentMarkers.push(marker);
            }
        });

        if (currentMarkers.length > 0) {
            const group = L.featureGroup(currentMarkers);
            map.fitBounds(group.getBounds().pad(0.2));
        }
        // 容器可见后强制重算尺寸并刷新瓦片，避免出现灰块/错位
        setTimeout(() => {
            if (map) {
                map.invalidateSize();
                map.eachLayer(layer => {
                    if (layer instanceof L.TileLayer) layer.redraw();
                });
            }
        }, 250);
    }

    function initLangButtons() {
        const cnBtn = document.getElementById('langCn');
        const enBtn = document.getElementById('langEn');
        const lang = window.lang.get();
        if (cnBtn && enBtn) {
            if (lang === 'cn') { cnBtn.classList.add('active'); enBtn.classList.remove('active'); }
            else { enBtn.classList.add('active'); cnBtn.classList.remove('active'); }
            cnBtn.addEventListener('click', () => window.lang.set('cn'));
            enBtn.addEventListener('click', () => window.lang.set('en'));
        }
    }

    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    const closeModal = document.querySelector('.close-modal');
    function closeModalFunc() { modal.style.display = 'none'; }
    if (closeModal) closeModal.addEventListener('click', closeModalFunc);
    window.addEventListener('click', (e) => { if (e.target === modal) closeModalFunc(); });

    Promise.all([loadMapData(), loadTimelineData()]).then(([women]) => {
        allWomen = women;
        if (defaultView !== 'timeline') setTimeout(() => initMap(), 400);
        initLangButtons();
    });
});