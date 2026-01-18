// App State
const state = {
    activeTab: 'bait',
    data: {
        bait: {
            dryMix: 1000,
            additive: 100,
            waterRatio: 0.3 // 30% water
        },
        converter: {
            lbs: '',
            oz: '',
            grams: '',
            kg: ''
        },
        distance: {
            ratio: 5.2,
            spool: 80, // cm per turn
            turns: 50
        }
    }
};

// DOM Elements
const mainContent = document.getElementById('main-content');
const navButtons = document.querySelectorAll('.nav-btn');

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    switchTab('bait');
    setupNav();
});

// Navigation Logic
function setupNav() {
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);

            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

function switchTab(tab) {
    state.activeTab = tab;
    renderTab(tab);
}

// Rendering Logic
function renderTab(tab) {
    mainContent.innerHTML = '';

    switch (tab) {
        case 'bait':
            renderBaitCalc();
            break;
        case 'converter':
            renderConverter();
            break;
        case 'distance':
            renderDistanceCalc();
            break;
        case 'calendar':
            renderCalendar();
            break;
    }

    // Refresh icons
    if (window.lucide) {
        lucide.createIcons();
    }
}

// --- Bait Calculator ---
function renderBaitCalc() {
    const html = `
        <div class="card">
            <h2 class="card-title"><i data-lucide="container"></i> Калькулятор прикормки</h2>
            <div class="input-group">
                <label class="input-label">Сухая смесь (г)</label>
                <input type="number" class="input-field" id="dry-mix" value="${state.data.bait.dryMix}">
            </div>
            <div class="input-group">
                <label class="input-label">Добавки (г/мл)</label>
                <input type="number" class="input-field" id="additive" value="${state.data.bait.additive}">
            </div>
            <div class="result-box">
                <div class="result-label">Рекомендуемый объем воды (мл)</div>
                <div class="result-value" id="water-result">~330</div>
            </div>
            <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 1rem;">
                * Расчет примерный. Зависит от впитывающей способности компонентов.
            </p>
        </div>
    `;
    mainContent.innerHTML = html;

    const inputs = ['dry-mix', 'additive'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', updateBaitCalc);
    });
    updateBaitCalc();
}

function updateBaitCalc() {
    const dry = parseFloat(document.getElementById('dry-mix').value) || 0;
    const add = parseFloat(document.getElementById('additive').value) || 0;
    const water = Math.round((dry + add) * state.data.bait.waterRatio);
    document.getElementById('water-result').textContent = `~${water} мл`;
}

// --- Converter ---
function renderConverter() {
    const html = `
        <div class="card">
            <h2 class="card-title"><i data-lucide="refresh-cw"></i> Конвертер весов</h2>
            <div class="form-grid">
                <div class="input-group">
                    <label class="input-label">Lbs (Фунты)</label>
                    <input type="number" class="input-field" id="conv-lbs" placeholder="0.0">
                </div>
                <div class="input-group">
                    <label class="input-label">Kg (Килограммы)</label>
                    <input type="number" class="input-field" id="conv-kg" placeholder="0.0">
                </div>
                <div class="input-group">
                    <label class="input-label">Oz (Унции)</label>
                    <input type="number" class="input-field" id="conv-oz" placeholder="0.0">
                </div>
                <div class="input-group">
                    <label class="input-label">G (Граммы)</label>
                    <input type="number" class="input-field" id="conv-g" placeholder="0.0">
                </div>
            </div>
            <div class="result-box" style="background: rgba(0, 255, 136, 0.07); border-color: var(--accent-green);">
                <div class="result-label" style="color: var(--accent-green);">Тип грузила / Тест</div>
                <div class="result-value" id="conv-hint" style="color: var(--accent-green); font-size: 1rem;">Введите значение...</div>
            </div>
        </div>
    `;
    mainContent.innerHTML = html;

    const convElements = {
        lbs: document.getElementById('conv-lbs'),
        kg: document.getElementById('conv-kg'),
        oz: document.getElementById('conv-oz'),
        g: document.getElementById('conv-g')
    };

    convElements.lbs.addEventListener('input', () => {
        const val = parseFloat(convElements.lbs.value);
        if (!isNaN(val)) {
            convElements.kg.value = (val * 0.453592).toFixed(2);
            updateConvHints(val, 'lbs');
        }
    });

    convElements.kg.addEventListener('input', () => {
        const val = parseFloat(convElements.kg.value);
        if (!isNaN(val)) {
            convElements.lbs.value = (val / 0.453592).toFixed(2);
        }
    });

    convElements.oz.addEventListener('input', () => {
        const val = parseFloat(convElements.oz.value);
        if (!isNaN(val)) {
            convElements.g.value = (val * 28.3495).toFixed(1);
        }
    });

    convElements.g.addEventListener('input', () => {
        const val = parseFloat(convElements.g.value);
        if (!isNaN(val)) {
            convElements.oz.value = (val / 28.3495).toFixed(2);
        }
    });
}

function updateConvHints(val, type) {
    const hint = document.getElementById('conv-hint');
    if (type === 'lbs') {
        if (val < 2) hint.textContent = "Легкое удилище / Пикер";
        else if (val < 3.5) hint.textContent = "Универсальное карповое удилище";
        else hint.textContent = "Тяжелое / Сподовое удилище";
    }
}

// --- Distance Calculator ---
function renderDistanceCalc() {
    const html = `
        <div class="card">
            <h2 class="card-title"><i data-lucide="gauge"></i> Дальность заброса</h2>
            <div class="input-group">
                <label class="input-label">Вымотка за оборот (см)</label>
                <input type="number" class="input-field" id="dist-spool" value="${state.data.distance.spool}">
            </div>
            <div class="input-group">
                <label class="input-label">Количество оборотов</label>
                <input type="number" class="input-field" id="dist-turns" value="${state.data.distance.turns}">
            </div>
            <div class="result-box">
                <div class="result-label">Дистанция (метры)</div>
                <div class="result-value" id="dist-result">0 м</div>
            </div>
        </div>
    `;
    mainContent.innerHTML = html;

    const inputs = ['dist-spool', 'dist-turns'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', updateDistanceCalc);
    });
    updateDistanceCalc();
}

function updateDistanceCalc() {
    const spool = parseFloat(document.getElementById('dist-spool').value) || 0;
    const turns = parseFloat(document.getElementById('dist-turns').value) || 0;
    const distance = (spool * turns) / 100;
    document.getElementById('dist-result').textContent = `${distance.toFixed(1)} м`;
}

// --- Calendar ---
function renderCalendar() {
    const html = `
        <div class="card">
            <h2 class="card-title"><i data-lucide="moon"></i> Прогноз клева (Луна)</h2>
            <div style="text-align: center; padding: 1rem;">
                <div id="moon-phase-icon" style="font-size: 3rem; margin-bottom: 1rem;">🌕</div>
                <div class="result-label">Текущая фаза: Полнолуние</div>
                <div class="result-value" style="color: var(--accent-gold); font-size: 1.25rem; margin-top: 1rem;">
                    Прогноз: Средний клев
                </div>
            </div>
            <div style="margin-top: 1.5rem; background: rgba(255,193,7,0.1); padding: 1rem; border-radius: 1rem; font-size: 0.85rem;">
                💡 <b>Совет:</b> В полнолуние хищник часто активен ночью. Попробуйте ловлю на светлые приманки или воблеры с сильной вибрацией.
            </div>
        </div>
    `;
    mainContent.innerHTML = html;
}
