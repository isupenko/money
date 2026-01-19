// ============================================
// УЧЕТ ДОХОДОВ И РАСХОДОВ ДЛЯ СЕРВИСА ПО РЕМОНТУ
// Версия 2.0 (без поля "Описание", с отчетом по дням)
// ============================================

// Категории операций (можно редактировать)
const CATEGORIES = {
    income: [
        'Ремонт смартфонов',
        'Ремонт компьютеров/ноутбуков', 
        'Ремонт принтеров',
        'Заправка картриджей',
        'Продажа запчастей',
        'Консультация',
        'Прочие доходы'
    ],
    expense: [
        'Закупка запчастей',
        'Покупка расходников',
        'Аренда помещения',
        'Коммунальные услуги',
        'Зарплата',
        'Реклама',
        'Налоги',
        'Прочие расходы'
    ]
};

// Глобальные переменные
let operations = [];
let nextId = 1;

// DOM элементы
let typeSelect, categorySelect, amountInput, dateInput;
let totalIncomeElement, totalExpenseElement, totalProfitElement;
let operationsTableBody, filterCategorySelect, searchInput;
let reportModal, modalTitle, modalBody;

// ============================================
// ОСНОВНЫЕ ФУНКЦИИ
// ============================================

// Инициализация приложения
function initApp() {
    console.log("Инициализация приложения...");
    
    // Получаем DOM элементы
    typeSelect = document.getElementById('type');
    categorySelect = document.getElementById('category');
    amountInput = document.getElementById('amount');
    dateInput = document.getElementById('date');
    
    totalIncomeElement = document.getElementById('totalIncome');
    totalExpenseElement = document.getElementById('totalExpense');
    totalProfitElement = document.getElementById('totalProfit');
    
    operationsTableBody = document.querySelector('#operationsTable tbody');
    filterCategorySelect = document.getElementById('filterCategory');
    searchInput = document.getElementById('searchInput');
    
    reportModal = document.getElementById('reportModal');
    modalTitle = document.getElementById('modalTitle');
    modalBody = document.getElementById('modalBody');
    
    // Устанавливаем сегодняшнюю дату по умолчанию
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    
    // Загружаем данные из localStorage
    loadOperations();
    
    // Инициализируем категории
    updateCategoryOptions();
    
    // Заполняем фильтр категорий
    populateFilterCategories();
    
    // Обновляем интерфейс
    renderTable();
    updateSummary();
    
    // Назначаем обработчики событий
    setupEventListeners();
    
    console.log("Приложение инициализировано!");
}

// Загрузить операции из localStorage
function loadOperations() {
    const saved = localStorage.getItem('budgetOperations');
    if (saved) {
        operations = JSON.parse(saved);
        // Находим максимальный ID
        nextId = operations.length > 0 ? Math.max(...operations.map(op => op.id)) + 1 : 1;
    }
    console.log(`Загружено ${operations.length} операций`);
}

// Сохранить операции в localStorage
function saveOperations() {
    localStorage.setItem('budgetOperations', JSON.stringify(operations));
    console.log(`Сохранено ${operations.length} операций`);
}

// Обновить опции категорий в зависимости от типа операции
function updateCategoryOptions() {
    console.log("Обновление категорий для типа:", typeSelect.value);
    
    // Очищаем текущие опции
    categorySelect.innerHTML = '';
    
    // Получаем нужные категории
    const categories = typeSelect.value === 'income' ? CATEGORIES.income : CATEGORIES.expense;
    
    // Добавляем новые опции
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
    
    console.log(`Добавлено ${categories.length} категорий`);
}

// Заполнить фильтр категорий
function populateFilterCategories() {
    filterCategorySelect.innerHTML = '<option value="">Все категории</option>';
    
    // Собираем все уникальные категории из операций
    const allCategories = [...new Set(operations.map(op => op.category))];
    
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filterCategorySelect.appendChild(option);
    });
}

// Добавить новую операцию
function addOperation(operation) {
    operation.id = nextId++;
    operations.unshift(operation); // Добавляем в начало
    saveOperations();
    renderTable();
    updateSummary();
    populateFilterCategories(); // Обновляем фильтр
    
    console.log(`Добавлена операция: ${operation.type} - ${operation.category} - ${operation.amount} руб.`);
}

// Удалить операцию
function deleteOperation(id) {
    if (confirm('Вы уверены, что хотите удалить эту запись?')) {
        operations = operations.filter(op => op.id !== id);
        saveOperations();
        renderTable();
        updateSummary();
        console.log(`Удалена операция с ID: ${id}`);
    }
}

// ============================================
// ОТОБРАЖЕНИЕ ДАННЫХ
// ============================================

// Обновить сводку
function updateSummary() {
    const totalIncome = operations
        .filter(op => op.type === 'income')
        .reduce((sum, op) => sum + op.amount, 0);
    
    const totalExpense = operations
        .filter(op => op.type === 'expense')
        .reduce((sum, op) => sum + op.amount, 0);
    
    const totalProfit = totalIncome - totalExpense;
    
    totalIncomeElement.textContent = totalIncome.toFixed(2) + ' ₽';
    totalExpenseElement.textContent = totalExpense.toFixed(2) + ' ₽';
    totalProfitElement.textContent = totalProfit.toFixed(2) + ' ₽';
    
    // Цвет прибыли
    totalProfitElement.style.color = totalProfit >= 0 ? '#2ecc71' : '#e74c3c';
}

// Отрисовать таблицу операций
function renderTable() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = filterCategorySelect.value;
    
    // Фильтрация операций
    let filteredOps = operations.filter(op => {
        const matchesSearch = op.category.toLowerCase().includes(searchTerm);
        const matchesCategory = !selectedCategory || op.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    
    // Очищаем таблицу
    operationsTableBody.innerHTML = '';
    
    if (filteredOps.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="5" style="text-align: center; padding: 40px; color: #999;">
                            Нет операций для отображения
                         </td>`;
        operationsTableBody.appendChild(row);
        return;
    }
    
    // Добавляем строки
    filteredOps.forEach(operation => {
        const row = document.createElement('tr');
        
        // Форматируем дату
        const date = new Date(operation.date);
        const formattedDate = date.toLocaleDateString('ru-RU');
        
        // Бейдж для типа операции
        const typeBadge = operation.type === 'income' 
            ? '<span class="badge badge-income">Доход</span>'
            : '<span class="badge badge-expense">Расход</span>';
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${typeBadge}</td>
            <td>${operation.category}</td>
            <td style="font-weight: 600; color: ${operation.type === 'income' ? '#2ecc71' : '#e74c3c'}">
                ${operation.type === 'income' ? '+' : '-'}${operation.amount.toFixed(2)} ₽
            </td>
            <td>
                <button class="action-btn delete-btn" onclick="deleteOperation(${operation.id})" title="Удалить">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        
        operationsTableBody.appendChild(row);
    });
}

// ============================================
// ОТЧЕТЫ
// ============================================

// Функция для генерации отчета по дням
function generateDailyReport() {
    if (operations.length === 0) {
        alert('Нет данных для отчета');
        return;
    }
    
    // Группируем операции по дням
    const operationsByDay = {};
    
    operations.forEach(op => {
        const dateStr = op.date; // Дата в формате YYYY-MM-DD
        
        if (!operationsByDay[dateStr]) {
            operationsByDay[dateStr] = {
                date: dateStr,
                incomes: [],
                expenses: [],
                totalIncome: 0,
                totalExpense: 0,
                profit: 0
            };
        }
        
        if (op.type === 'income') {
            operationsByDay[dateStr].incomes.push(op);
            operationsByDay[dateStr].totalIncome += op.amount;
        } else {
            operationsByDay[dateStr].expenses.push(op);
            operationsByDay[dateStr].totalExpense += op.amount;
        }
        
        operationsByDay[dateStr].profit = operationsByDay[dateStr].totalIncome - operationsByDay[dateStr].totalExpense;
    });
    
    // Сортируем дни по дате (новые сверху)
    const sortedDays = Object.values(operationsByDay)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Создаем HTML для отчета
    let reportHTML = `
        <div class="daily-report">
            <h3 style="color: var(--primary); margin-bottom: 20px;">
                <i class="fas fa-calendar-day"></i> Отчет по дням
            </h3>
            <p style="margin-bottom: 20px; color: var(--gray);">
                Всего дней с операциями: ${sortedDays.length}
            </p>
    `;
    
    // Добавляем данные по каждому дню
    sortedDays.forEach(day => {
        const dateObj = new Date(day.date);
        const formattedDate = dateObj.toLocaleDateString('ru-RU', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        reportHTML += `
            <div class="day-card" style="
                border: 1px solid var(--border);
                border-radius: 10px;
                padding: 15px;
                margin-bottom: 15px;
                background: ${day.profit >= 0 ? '#f8fdf9' : '#fef6f6'};
            ">
                <div style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 10px;
                    padding-bottom: 10px;
                    border-bottom: 1px solid var(--border);
                ">
                    <h4 style="margin: 0; color: var(--dark);">
                        <i class="far fa-calendar"></i> ${formattedDate}
                    </h4>
                    <span style="
                        font-weight: bold;
                        font-size: 1.2em;
                        color: ${day.profit >= 0 ? '#2ecc71' : '#e74c3c'};
                    ">
                        ${day.profit >= 0 ? '+' : ''}${day.profit.toFixed(2)} ₽
                    </span>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                    <div style="
                        background: rgba(46, 204, 113, 0.1);
                        padding: 10px;
                        border-radius: 6px;
                        border-left: 4px solid var(--income);
                    ">
                        <div style="font-weight: 600; color: var(--income);">
                            Доходы: ${day.totalIncome.toFixed(2)} ₽
                        </div>
                        <div style="font-size: 0.9em; color: var(--gray); margin-top: 5px;">
                            ${day.incomes.length} операций
                        </div>
                    </div>
                    
                    <div style="
                        background: rgba(231, 76, 60, 0.1);
                        padding: 10px;
                        border-radius: 6px;
                        border-left: 4px solid var(--expense);
                    ">
                        <div style="font-weight: 600; color: var(--expense);">
                            Расходы: ${day.totalExpense.toFixed(2)} ₽
                        </div>
                        <div style="font-size: 0.9em; color: var(--gray); margin-top: 5px;">
                            ${day.expenses.length} операций
                        </div>
                    </div>
                </div>
                
                <div style="font-size: 0.9em;">
                    <details style="margin-top: 10px;">
                        <summary style="
                            cursor: pointer;
                            color: var(--primary);
                            font-weight: 600;
                            padding: 5px;
                        ">
                            <i class="fas fa-list"></i> Детализация операций (${day.incomes.length + day.expenses.length})
                        </summary>
                        
                        <div style="margin-top: 10px;">
        `;
        
        // Показываем доходы
        if (day.incomes.length > 0) {
            reportHTML += `<div style="margin-bottom: 10px;"><strong>Доходы:</strong></div>`;
            day.incomes.forEach(income => {
                reportHTML += `
                    <div style="
                        display: flex;
                        justify-content: space-between;
                        padding: 5px 10px;
                        background: rgba(46, 204, 113, 0.05);
                        margin-bottom: 3px;
                        border-radius: 4px;
                    ">
                        <span>${income.category}</span>
                        <span style="color: var(--income); font-weight: 600;">
                            +${income.amount.toFixed(2)} ₽
                        </span>
                    </div>
                `;
            });
        }
        
        // Показываем расходы
        if (day.expenses.length > 0) {
            reportHTML += `<div style="margin-top: 10px; margin-bottom: 10px;"><strong>Расходы:</strong></div>`;
            day.expenses.forEach(expense => {
                reportHTML += `
                    <div style="
                        display: flex;
                        justify-content: space-between;
                        padding: 5px 10px;
                        background: rgba(231, 76, 60, 0.05);
                        margin-bottom: 3px;
                        border-radius: 4px;
                    ">
                        <span>${expense.category}</span>
                        <span style="color: var(--expense); font-weight: 600;">
                            -${expense.amount.toFixed(2)} ₽
                        </span>
                    </div>
                `;
            });
        }
        
        reportHTML += `
                        </div>
                    </details>
                </div>
            </div>
        `;
    });
    
    reportHTML += `
            <div style="
                margin-top: 20px;
                padding: 15px;
                background: var(--light);
                border-radius: 8px;
                text-align: center;
            ">
                <strong>Итого за все дни:</strong><br>
                <span style="color: var(--income);">Доходы: ${sortedDays.reduce((sum, day) => sum + day.totalIncome, 0).toFixed(2)} ₽</span> | 
                <span style="color: var(--expense);">Расходы: ${sortedDays.reduce((sum, day) => sum + day.totalExpense, 0).toFixed(2)} ₽</span> | 
                <span style="color: var(--profit); font-weight: bold;">
                    Прибыль: ${sortedDays.reduce((sum, day) => sum + day.profit, 0).toFixed(2)} ₽
                </span>
            </div>
        </div>
    `;
    
    // Показываем модальное окно
    modalTitle.textContent = 'Отчет по дням';
    modalBody.innerHTML = reportHTML;
    reportModal.style.display = 'flex';
}

// Сгенерировать отчет за период
function generatePeriodReport(days, title) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);
    
    // Фильтруем операции за период
    const periodOps = operations.filter(op => {
        const opDate = new Date(op.date);
        return opDate >= startDate && opDate <= endDate;
    });
    
    // Группируем по категориям
    const incomeByCategory = {};
    const expenseByCategory = {};
    
    periodOps.forEach(op => {
        if (op.type === 'income') {
            incomeByCategory[op.category] = (incomeByCategory[op.category] || 0) + op.amount;
        } else {
            expenseByCategory[op.category] = (expenseByCategory[op.category] || 0) + op.amount;
        }
    });
    
    // Рассчитываем итоги
    const totalIncome = periodOps
        .filter(op => op.type === 'income')
        .reduce((sum, op) => sum + op.amount, 0);
    
    const totalExpense = periodOps
        .filter(op => op.type === 'expense')
        .reduce((sum, op) => sum + op.amount, 0);
    
    const totalProfit = totalIncome - totalExpense;
    
    // Форматируем даты
    const formatDate = (date) => date.toLocaleDateString('ru-RU');
    
    // Создаем HTML для отчета
    let reportHTML = `
        <div class="report-period">
            <p><strong>Период:</strong> ${formatDate(startDate)} - ${formatDate(endDate)}</p>
            <p><strong>Всего операций:</strong> ${periodOps.length}</p>
        </div>
        
        <div class="report-summary">
            <div style="background: #d5f4e6; padding: 15px; border-radius: 8px; margin: 10px 0;">
                <h3 style="color: #27ae60; margin-top: 0;">Доходы: ${totalIncome.toFixed(2)} ₽</h3>
            </div>
            <div style="background: #fadbd8; padding: 15px; border-radius: 8px; margin: 10px 0;">
                <h3 style="color: #e74c3c; margin-top: 0;">Расходы: ${totalExpense.toFixed(2)} ₽</h3>
            </div>
            <div style="background: ${totalProfit >= 0 ? '#d5f4e6' : '#fadbd8'}; padding: 15px; border-radius: 8px; margin: 10px 0;">
                <h3 style="color: ${totalProfit >= 0 ? '#27ae60' : '#e74c3c'}; margin-top: 0;">
                    Прибыль: ${totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)} ₽
                </h3>
            </div>
        </div>
    `;
    
    // Добавляем детализацию по категориям доходов
    if (Object.keys(incomeByCategory).length > 0) {
        reportHTML += `<h4>Доходы по категориям:</h4><ul>`;
        for (const [category, amount] of Object.entries(incomeByCategory)) {
            reportHTML += `<li>${category}: <strong>${amount.toFixed(2)} ₽</strong></li>`;
        }
        reportHTML += `</ul>`;
    }
    
    // Добавляем детализацию по категориям расходов
    if (Object.keys(expenseByCategory).length > 0) {
        reportHTML += `<h4>Расходы по категориям:</h4><ul>`;
        for (const [category, amount] of Object.entries(expenseByCategory)) {
            reportHTML += `<li>${category}: <strong>${amount.toFixed(2)} ₽</strong></li>`;
        }
        reportHTML += `</ul>`;
    }
    
    // Показываем модальное окно
    modalTitle.textContent = title;
    modalBody.innerHTML = reportHTML;
    reportModal.style.display = 'flex';
}

// ============================================
// ОБРАБОТЧИКИ СОБЫТИЙ
// ============================================

function setupEventListeners() {
    console.log("Настройка обработчиков событий...");
    
    // Изменение типа операции
    typeSelect.addEventListener('change', updateCategoryOptions);
    
    // Отправка формы
    document.getElementById('operationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Получаем значения из формы
        const type = typeSelect.value;
        const category = categorySelect.value;
        const amount = parseFloat(amountInput.value);
        const date = dateInput.value;
        
        // Валидация
        if (!amount || amount <= 0) {
            alert('Пожалуйста, введите корректную сумму');
            return;
        }
        
        // Создаем объект операции
        const operation = {
            type,
            category,
            amount,
            date
        };
        
        // Добавляем операцию
        addOperation(operation);
        
        // Сбрасываем форму (кроме даты)
        amountInput.value = '';
        
        // Фокусируемся на поле суммы
        amountInput.focus();
        
        alert('Запись успешно добавлена!');
    });
    
    // Кнопки отчетов
    document.getElementById('showDayReport').addEventListener('click', generateDailyReport);
    
    document.getElementById('showWeekReport').addEventListener('click', function() {
        generatePeriodReport(7, 'Отчет за неделю');
    });
    
    document.getElementById('showMonthReport').addEventListener('click', function() {
        generatePeriodReport(30, 'Отчет за месяц');
    });
    
    // Фильтрация таблицы
    filterCategorySelect.addEventListener('change', renderTable);
    searchInput.addEventListener('input', renderTable);
    
    // Модальное окно
    document.querySelector('.close-modal').addEventListener('click', function() {
        reportModal.style.display = 'none';
    });
    
    // Закрытие модального окна при клике вне его
    window.addEventListener('click', function(event) {
        if (event.target === reportModal) {
            reportModal.style.display = 'none';
        }
    });
    
    // Экспорт данных
    document.getElementById('exportBtn').addEventListener('click', function() {
        const dataStr = JSON.stringify(operations, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `budget_data_${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        alert('Данные экспортированы в JSON файл!');
    });
    
    // Импорт данных
    document.getElementById('importBtn').addEventListener('click', function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = function(e) {
            const file = e.target.files[0];
            const reader = new FileReader();
            
            reader.onload = function(event) {
                try {
                    const importedOps = JSON.parse(event.target.result);
                    operations = importedOps;
                    nextId = operations.length > 0 ? Math.max(...operations.map(op => op.id)) + 1 : 1;
                    
                    saveOperations();
                    renderTable();
                    updateSummary();
                    populateFilterCategories();
                    
                    alert(`Успешно импортировано ${operations.length} операций!`);
                } catch (error) {
                    alert('Ошибка при импорте файла. Проверьте формат данных.');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    });
    
    // Очистка данных
    document.getElementById('clearDataBtn').addEventListener('click', function() {
        if (confirm('ВНИМАНИЕ! Все данные будут удалены без возможности восстановления. Продолжить?')) {
            operations = [];
            nextId = 1;
            saveOperations();
            renderTable();
            updateSummary();
            populateFilterCategories();
            alert('Все данные очищены.');
        }
    });
    
    console.log("Обработчики событий настроены!");
}

// ============================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ============================================

// Инициализируем приложение при загрузке страницы
document.addEventListener('DOMContentLoaded', initApp);

// Делаем функции глобальными для обработки событий в HTML
window.deleteOperation = deleteOperation;