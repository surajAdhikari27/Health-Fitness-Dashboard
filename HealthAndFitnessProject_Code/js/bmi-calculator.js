function calculateBmi(e) {
    e.preventDefault();

    var h = parseFloat(document.getElementById('bmi-height').value) / 100;
    var w = parseFloat(document.getElementById('bmi-weight').value);

    if (!h || !w) return;

    var bmi = +(w / (h * h)).toFixed(1);

    storeData('bmi', {
        height: h * 100,
        weight: w,
        value: bmi,
        date: today()
    });

    document.getElementById('bmi-value').textContent = bmi.toFixed(1);

    var minW = (18.5 * h * h).toFixed(1);
    var maxW = (24.9 * h * h).toFixed(1);

    document.getElementById('healthy-range').textContent =
        `${minW} – ${maxW} kg`;

    var badge = document.getElementById('bmi-badge');
    var interp = document.getElementById('bmi-interpretation');
    var markerPct = 50;

    if (bmi < 18.5) {
        badge.textContent = 'Underweight';
        badge.className =
            'px-3 py-1 rounded-full bg-accent text-on-accent font-label text-label-md';

        interp.textContent =
            'Your BMI is below 18.5. Focus on nutrient-dense meals and strength-building routines to support healthy weight.';

        markerPct = 12;

    } else if (bmi < 25) {
        badge.textContent = 'Normal Weight';
        badge.className =
            'px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md';

        interp.textContent =
            'Your BMI falls within the normal range (18.5–24.9). Maintaining regular physical activity and balanced nutrition supports long-term cardiovascular and metabolic health.';

        markerPct = 25 + (bmi - 18.5) / 6.4 * 25;

    } else if (bmi < 30) {
        badge.textContent = 'Overweight';
        badge.className =
            'px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md';

        interp.textContent =
            'Your BMI is between 25.0 and 29.9. Gradual increases in daily steps and balanced calorie targets can help move toward your goal range.';

        markerPct = 50 + (bmi - 25) / 5 * 25;

    } else {
        badge.textContent = 'Obesity';
        badge.className =
            'px-3 py-1 rounded-full bg-danger-container text-on-danger-container font-label text-label-md';

        interp.textContent =
            'Your BMI is 30.0 or above. Consider partnering with a healthcare provider to create a sustainable, personalized wellness plan.';

        markerPct = Math.min(95, 75 + (bmi - 30) / 10 * 25);
    }

    document.getElementById('bmi-marker').style.left =
        `${markerPct}%`;
}