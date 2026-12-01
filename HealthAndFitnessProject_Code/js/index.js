var chartData = {
    steps: {
        max: 12000,
        unit: 'steps',
        values: [8420, 9650, 7100, 10840, 9120, 7250, 6400]
    },

    calories: {
        max: 750,
        unit: 'kcal',
        values: [490, 560, 410, 630, 520, 420, 380]
    },

    minutes: {
        max: 80,
        unit: 'min',
        values: [50, 62, 40, 70, 55, 45, 35]
    }
};

var currentMetric = 'steps';
var waterLiters = loadData('water-' + today(), 1.8);


function renderChart(metric) {
    currentMetric = metric;

    var container = document.getElementById('weekly-chart');
    var data = chartData[metric];

    var targetLine = container.querySelector('div');

    container.innerHTML = '';

    if (targetLine) {
        container.appendChild(targetLine);
    }

    data.values.forEach(function (val, idx) {
        var pct = Math.min(100, Math.round(val / data.max * 100));

        var isToday = idx === (
            loadData('activities', null) === null ? 5 : 6
        );

        var barWrap = document.createElement('div');

        barWrap.className =
            'flex flex-col items-center justify-end h-full gap-1 group cursor-pointer';

        barWrap.innerHTML = `
            <div
                class="w-full max-w-10 rounded-t-md transition-colors duration-state-change ${isToday ? 'bg-primary' : 'bg-accent group-hover:bg-primary'}"
                style="height: ${pct}%;">
            </div>
        `;

        barWrap.addEventListener('mouseenter', function () {
            var tip = document.getElementById('chart-tooltip');

            tip.textContent = `${val.toLocaleString()} ${data.unit}`;
            tip.classList.remove('hidden');
        });

        barWrap.addEventListener('mouseleave', function () {
            document.getElementById('chart-tooltip').classList.add('hidden');
        });

        container.appendChild(barWrap);
    });
}


function switchChartMetric(metric, btn) {
    document.querySelectorAll('.chart-tab').forEach(function (el) {
        el.className =
            'chart-tab px-3 py-1 rounded-sm text-on-surface-muted hover:text-on-surface font-label text-label-md';
    });

    btn.className =
        'chart-tab px-3 py-1 rounded-sm bg-surface text-primary shadow-sm font-label text-label-md';

    renderChart(metric);
}


function updateDayView(val) {
    if (val === 'yesterday') {
        document.getElementById('stat-steps').textContent = '9,120';
        document.getElementById('pct-steps').textContent = '91% completed';

        document.getElementById('stat-cals').innerHTML =
            '520 <span class="font-body text-body-md text-on-surface-muted">kcal</span>';

        document.getElementById('bar-cals').style.width = '87%';
        document.getElementById('pct-cals').textContent = '87% completed';

    } else {
        document.getElementById('stat-steps').textContent = '7,250';
        document.getElementById('pct-steps').textContent = '73% completed';

        document.getElementById('stat-cals').innerHTML =
            '420 <span class="font-body text-body-md text-on-surface-muted">kcal</span>';

        document.getElementById('bar-cals').style.width = '70%';
        document.getElementById('pct-cals').textContent = '70% completed';
    }
}


function addWater() {
    waterLiters = +(waterLiters + 0.25).toFixed(2);

    storeData('water-' + today(), waterLiters);

    document.getElementById('stat-water').innerHTML =
        `${waterLiters.toFixed(1)} <span class="font-body text-body-md text-on-surface-muted">L</span>`;

    var pct = Math.round(waterLiters / 2.5 * 100);

    document.getElementById('pct-water').textContent =
        `${pct}% completed`;

    showToast('Added 250 ml water');
}


function toggleDropdown(id) {
    var el = document.getElementById(id);

    var other = id === 'notif-menu'
        ? 'profile-menu'
        : 'notif-menu';

    document.getElementById(other).classList.add('hidden');

    el.classList.toggle('hidden');
}


function showToast(msg) {
    var t = document.getElementById('toast');

    t.textContent = msg;
    t.classList.remove('hidden');

    setTimeout(function () {
        t.classList.add('hidden');
    }, 2600);
}


renderChart('steps');