var rangeStats = {
    '7d': {
        steps: '8,397',
        burn: '487 kcal',
        cons: '86%',
        weight: '-0.6 kg'
    },

    '30d': {
        steps: '8,910',
        burn: '512 kcal',
        cons: '88%',
        weight: '-1.4 kg'
    },

    '3m': {
        steps: '8,640',
        burn: '495 kcal',
        cons: '84%',
        weight: '-2.3 kg'
    }
};


function setRange(r, btn) {
    document.querySelectorAll('.range-btn').forEach(function (el) {
        el.className =
            'range-btn px-3 py-1.5 rounded-sm text-on-surface-muted hover:text-on-surface font-label text-label-md';
    });

    btn.className =
        'range-btn px-3 py-1.5 rounded-sm bg-secondary text-on-secondary font-label text-label-md';

    var s = rangeStats[r];

    document.getElementById('kpi-steps').textContent = s.steps;
    document.getElementById('kpi-burn').textContent = s.burn;
    document.getElementById('kpi-consistency').textContent = s.cons;
    document.getElementById('kpi-weight').textContent = s.weight;
}


function showToast(msg) {
    var t = document.getElementById('toast');

    t.textContent = msg;
    t.classList.remove('hidden');

    setTimeout(function () {
        t.classList.add('hidden');
    }, 2800);
}