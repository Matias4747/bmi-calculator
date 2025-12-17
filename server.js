const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'assets')));



const generatePage = (content) => `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Калькулятор ИМТ</title>
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <div class="main-container">
        ${content}
    </div>
</body>
</html>
`;

app.get('/', (req, res) => {
    const bmiForm = `
        <div class="form-section">
            <h1>Введите данные для расчёта ИМТ</h1>
            <form action="/bmi-result" method="POST">
                <label for="weight">Вес (кг):</label>
                <input type="number" step="0.1" name="weight" placeholder="80.5" required>

                <label for="height">Рост (см):</label>
                <input type="number" name="height" placeholder="180" required>

                <p>Укажите рост в сантиметрах!</p>

                <button type="submit">Рассчитать ИМТ</button>
            </form>
        </div>
    `;
    res.send(generatePage(bmiForm));
});

app.post('/bmi-result', (req, res) => {
    const weight = parseFloat(req.body.weight);
    const heightInCm = parseFloat(req.body.height);

    if (isNaN(weight) || isNaN(heightInCm) || weight <= 0 || heightInCm <= 0) {
        return res.send(generatePage(`
            <div class="error-message">
                <h1 style="color: red;">Ошибка ввода</h1>
                <p>Пожалуйста, введите корректные положительные значения!</p>
                <a href="/">← Вернуться к вводу</a>
            </div>
        `));
    }

    const heightInMeters = heightInCm / 100;
    const bmi = weight / (heightInMeters * heightInMeters);

    let category = '';
    let categoryColor = '';

    if (bmi < 18.5) {
        category = 'Недовес';
        categoryColor = '#e74c3c';
    } else if (bmi < 25) {
        category = 'Нормальный вес';
        categoryColor = '#27ae60';
    } else if (bmi < 30) {
        category = 'Избыточный вес';
        categoryColor = '#f39c12';
    } else {
        category = 'Ожирение';
        categoryColor = '#c0392b';
    }

    const resultPage = `
        <div class="result-section">
            <h1>Ваш ИМТ: ${bmi.toFixed(2)}</h1>
            <p style="color: ${categoryColor}; font-size: 1.5em; font-weight: bold;">Категория: ${category}</p>
            <table>
                <tr><th>Вес</th><th>Рост</th><th>ИМТ</th></tr>
                <tr><td>${weight} кг</td><td>${heightInCm} см</td><td>${bmi.toFixed(2)}</td></tr>
            </table>
            <a href="/">← Рассчитать снова</a>
        </div>
    `;
    res.send(generatePage(resultPage));
});

app.listen(port, () => {
    console.log(`Сервер работает на http://localhost:${port}`);
});
