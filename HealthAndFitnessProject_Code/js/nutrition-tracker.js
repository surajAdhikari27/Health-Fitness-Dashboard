var calTarget = Number(loadData('settings', {}).cal) || 2200;

var foods = [
    {
        meal: 'Breakfast',
        name: 'Steel-Cut Oats & Blueberries',
        qty: '1 bowl',
        cal: 340,
        pro: 14,
        carb: 56,
        fat: 7
    },
    {
        meal: 'Breakfast',
        name: 'Greek Yogurt & Chia',
        qty: '150 g',
        cal: 150,
        pro: 16,
        carb: 10,
        fat: 4
    },
    {
        meal: 'Lunch',
        name: 'Grilled Salmon Quinoa Bowl',
        qty: '1 serving',
        cal: 580,
        pro: 42,
        carb: 52,
        fat: 22
    },
    {
        meal: 'Dinner',
        name: 'Herb Chicken & Roasted Greens',
        qty: '1 plate',
        cal: 410,
        pro: 34,
        carb: 38,
        fat: 12
    },
    {
        meal: 'Snacks',
        name: 'Almonds & Green Apple',
        qty: '1 handful',
        cal: 160,
        pro: 6,
        carb: 28,
        fat: 7
    }
];


var initialFoods = loadData('foods', null);
var foodsBaseline = JSON.stringify(initialFoods);

foods = loadRecords('foods', foods, initialFoods);
rememberRecords('foods', foods, foodsBaseline);


function renderNutrition() {
    var totals = foods.reduce(function (acc, f) {
        acc.cal += f.cal;
        acc.pro += f.pro;
        acc.carb += f.carb;
        acc.fat += f.fat;

        return acc;
    }, {
        cal: 0,
        pro: 0,
        carb: 0,
        fat: 0
    });

    document.getElementById('cal-intake').textContent =
        totals.cal.toLocaleString();

    var rem = Math.max(0, calTarget - totals.cal);

    document.getElementById('cal-remaining').textContent =
        `${rem.toLocaleString()} kcal`;

    document.getElementById('cal-bar').style.width =
        `${Math.min(100, Math.round(totals.cal / calTarget * 100))}%`;


    document.getElementById('macro-protein').textContent =
        `${totals.pro} g`;

    document.getElementById('macro-carbs').textContent =
        `${totals.carb} g`;

    document.getElementById('macro-fat').textContent =
        `${totals.fat} g`;


    var sumG = totals.pro + totals.carb + totals.fat;

    var pPct = Math.round(totals.pro / (sumG || 1) * 100);
    var cPct = Math.round(totals.carb / (sumG || 1) * 100);
    var fPct = sumG ? Math.max(0, 100 - pPct - cPct) : 0;


    document.getElementById('donut-total-g').textContent =
        `${sumG} g`;

    document.getElementById('pct-p').textContent =
        `${pPct}%`;

    document.getElementById('pct-c').textContent =
        `${cPct}%`;

    document.getElementById('pct-f').textContent =
        `${fPct}%`;


    
    var circ = 289;

    var pLen = pPct / 100 * circ;
    var cLen = cPct / 100 * circ;
    var fLen = fPct / 100 * circ;


    
    document.getElementById('donut-protein').setAttribute(
        'stroke-dasharray',
        `${pLen} ${circ}`
    );

    document.getElementById('donut-carbs').setAttribute(
        'stroke-dasharray',
        `${cLen} ${circ}`
    );

    document.getElementById('donut-carbs').setAttribute(
        'stroke-dashoffset',
        `${-pLen}`
    );

    document.getElementById('donut-fat').setAttribute(
        'stroke-dasharray',
        `${fLen} ${circ}`
    );

    document.getElementById('donut-fat').setAttribute(
        'stroke-dashoffset',
        `${-(pLen + cLen)}`
    );


    var mealImages = {
        'Breakfast': 'assets/meal-breakfast-bowl.jpg',
        'Lunch': 'assets/meal-salmon-quinoa-lunch.jpg',
        'Dinner': 'assets/meal-herb-chicken-dinner.jpg',
        'Snacks': 'assets/meal-smoothie-nuts.jpg'
    };

    var categories = [
        'Breakfast',
        'Lunch',
        'Dinner',
        'Snacks'
    ];

    var grid = document.getElementById('meals-grid');

    grid.innerHTML = '';


   
    categories.forEach(function (cat) {
        var items = foods.filter(function (f) {
            return f.meal === cat;
        });

        var catCal = items.reduce(function (s, i) {
            return s + i.cal;
        }, 0);


    
        var rows = items.map(function (f) {
            var idx = foods.indexOf(f);

            return `
                <li class="py-3 flex items-center justify-between gap-3">

                    <div>
                        <p class="font-title text-title-md text-on-surface">
                            ${escapeHtml(f.name)}
                        </p>

                        <p class="font-body text-body-sm text-on-surface-muted tabular-nums">
                            ${escapeHtml(f.qty)} · P ${f.pro}g · C ${f.carb}g · F ${f.fat}g
                        </p>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                        <span class="font-label text-label-md text-on-surface tabular-nums">
                            ${f.cal} kcal
                        </span>

                        <button
                            type="button"
                            onclick="removeFood(${idx})"
                            aria-label="Remove ${escapeHtml(f.name)}"
                            class="p-1 rounded-sm text-on-surface-muted hover:text-danger hover:bg-danger-container">

                            <span
                                class="material-symbols-outlined text-body-md"
                                aria-hidden="true">
                                delete
                            </span>

                        </button>
                    </div>

                </li>
            `;
        }).join('') || `
            <li class="py-4 font-body text-body-sm text-on-surface-muted">
                No items logged yet.
            </li>
        `;


        grid.innerHTML += `
            <article class="group bg-surface border border-border-subtle rounded-lg overflow-hidden shadow-sm flex flex-col">

                <div class="aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
                    <img
                        src="${mealImages[cat]}"
                        alt="${cat} healthy meal"
                        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter">
                </div>

                <div class="p-6 flex flex-col gap-3">

                    <header class="flex items-center justify-between pb-3 border-b border-border-subtle">

                        <h3 class="font-headline text-headline-sm text-on-surface">
                            ${cat}
                        </h3>

                        <span class="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md tabular-nums">
                            ${catCal} kcal
                        </span>

                    </header>

                    <ul class="divide-y divide-border-subtle">
                        ${rows}
                    </ul>

                </div>

            </article>
        `;
    });
}


function addFood(e) {
    e.preventDefault();

    foods.push({
        meal: document.getElementById('f-meal').value,
        name: document.getElementById('f-name').value.trim(),
        qty: document.getElementById('f-qty').value.trim(),
        cal: parseInt(document.getElementById('f-cal').value, 10),
        pro: parseInt(document.getElementById('f-pro').value, 10),
        carb: parseInt(document.getElementById('f-carb').value, 10),
        fat: parseInt(document.getElementById('f-fat').value, 10)
    });

    saveRecords('foods', foods, function (success, records) {
        foods = records;

        renderNutrition();

        if (!success) {
            return;
        }

        document.getElementById('food-modal').close();

        e.target.reset();

        showToast('Food item added');
    });
}


function removeFood(idx) {
    foods.splice(idx, 1);

    saveRecords('foods', foods, function (success, records) {
        foods = records;

        renderNutrition();

        if (!success) {
            return;
        }

        showToast('Food item removed');
    });
}


function showToast(msg) {
    var t = document.getElementById('toast');

    t.textContent = msg;
    t.classList.remove('hidden');

    setTimeout(function () {
        t.classList.add('hidden');
    }, 2500);
}


renderNutrition();