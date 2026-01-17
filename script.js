// Получаем элементы DOM
const priceInput = document.getElementById('price');
const discountInput = document.getElementById('discount');
const resultDisplay = document.getElementById('result');
const resetBtn = document.getElementById('resetBtn');
const langRuBtn = document.getElementById('langRu');
const langEnBtn = document.getElementById('langEn');
const langDeBtn = document.getElementById('langDe');
const notesBtn = document.getElementById('notesBtn');
const notesOverlay = document.getElementById('notesOverlay');
const notesClose = document.getElementById('notesClose');
const notesInput = document.getElementById('notesInput');
const notesAddBtn = document.getElementById('notesAddBtn');
const notesList = document.getElementById('notesList');

// Объект переводов
const translations = {
    ru: {
        pageTitle: 'Калькулятор скидок',
        title: 'Расчёт скидок',
        priceLabel: 'Ввод цены товара',
        pricePlaceholder: 'Введите цену товара',
        discountLabel: 'Ввод размера скидки',
        discountPlaceholder: 'Введите размер скидки (%)',
        resultLabel: 'Цена товара со скидкой',
        resetBtn: 'Сброс',
        currency: '€'
    },
    en: {
        pageTitle: 'Discount Calculator',
        title: 'Discount Calculator',
        priceLabel: 'Product Price',
        pricePlaceholder: 'Enter product price',
        discountLabel: 'Discount Amount',
        discountPlaceholder: 'Enter discount (%)',
        resultLabel: 'Price with Discount',
        resetBtn: 'Reset',
        currency: '€'
    },
    de: {
        pageTitle: 'Rabattrechner',
        title: 'Rabattrechner',
        priceLabel: 'Produktpreis',
        pricePlaceholder: 'Produktpreis eingeben',
        discountLabel: 'Rabattbetrag',
        discountPlaceholder: 'Rabatt eingeben (%)',
        resultLabel: 'Preis mit Rabatt',
        resetBtn: 'Zurücksetzen',
        currency: '€'
    }
};

// Текущий язык (по умолчанию русский)
let currentLang = localStorage.getItem('language') || 'ru';

// Функция для перевода интерфейса
function translatePage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);
    
    // Обновляем атрибут lang у html
    document.documentElement.lang = lang;
    
    // Переводим элементы с data-i18n
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });
    
    // Переводим placeholder'ы
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        if (translations[lang][key]) {
            element.placeholder = translations[lang][key];
        }
    });
    
    // Обновляем title страницы
    document.title = translations[lang].pageTitle;
    
    // Обновляем активную кнопку языка
    langRuBtn.classList.toggle('active', lang === 'ru');
    langEnBtn.classList.toggle('active', lang === 'en');
    langDeBtn.classList.toggle('active', lang === 'de');
    
    // Пересчитываем результат с новой валютой
    calculateDiscount();
}

// Функция для расчета скидки
function calculateDiscount() {
    const price = parseFloat(priceInput.value) || 0;
    const discount = parseFloat(discountInput.value) || 0;
    const currency = translations[currentLang].currency;
    
    if (price <= 0 || discount < 0 || discount > 100) {
        resultDisplay.textContent = '0.00 ' + currency;
        return;
    }
    
    const discountAmount = (price * discount) / 100;
    const finalPrice = price - discountAmount;
    
    // Форматируем число с двумя знаками после запятой
    resultDisplay.textContent = finalPrice.toFixed(2) + ' ' + currency;
}

// Функция для сброса всех полей
function resetFields() {
    priceInput.value = '';
    discountInput.value = '';
    const currency = translations[currentLang].currency;
    resultDisplay.textContent = '0.00 ' + currency;
    
    // Убираем фокус с полей
    priceInput.blur();
    discountInput.blur();
}

// Загружаем сохраненный язык при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    translatePage(currentLang);
    
    // Добавляем обработчики событий для кнопок переключения языка
    langRuBtn.addEventListener('click', () => translatePage('ru'));
    langEnBtn.addEventListener('click', () => translatePage('en'));
    langDeBtn.addEventListener('click', () => translatePage('de'));
    
    // Добавляем обработчики событий для инпутов
    priceInput.addEventListener('input', calculateDiscount);
    discountInput.addEventListener('input', calculateDiscount);
    
    // Добавляем обработчик для кнопки сброса
    resetBtn.addEventListener('click', resetFields);
    
    // Обработка Enter для быстрого расчета
    priceInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            discountInput.focus();
        }
    });
    
    discountInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            calculateDiscount();
        }
    });
    
    // Функция для загрузки заметок из LocalStorage
    function loadNotes() {
        const savedNotes = localStorage.getItem('notes');
        if (savedNotes) {
            try {
                return JSON.parse(savedNotes);
            } catch (e) {
                return [];
            }
        }
        return [];
    }
    
    // Функция для сохранения заметок в LocalStorage
    function saveNotes(notes) {
        localStorage.setItem('notes', JSON.stringify(notes));
    }
    
    // Функция для отображения заметок
    function renderNotes() {
        const notes = loadNotes();
        notesList.innerHTML = '';
        
        if (notes.length === 0) {
            notesList.innerHTML = '<div class="notes-empty">Нет заметок</div>';
            return;
        }
        
        notes.forEach((note, index) => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note-item';
            noteElement.innerHTML = `
                <div class="note-text">${escapeHtml(note.text)}</div>
                <button class="note-delete" data-index="${index}" title="Удалить заметку">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                </button>
            `;
            notesList.appendChild(noteElement);
        });
        
        // Добавляем обработчики для кнопок удаления
        document.querySelectorAll('.note-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                deleteNote(index);
            });
        });
        
        // Прокручиваем вниз к последней заметке
        notesList.scrollTop = notesList.scrollHeight;
    }
    
    // Функция для экранирования HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Функция для добавления заметки
    function addNote() {
        const text = notesInput.value.trim();
        if (text === '') {
            return;
        }
        
        const notes = loadNotes();
        notes.push({
            text: text,
            date: new Date().toISOString()
        });
        saveNotes(notes);
        notesInput.value = '';
        renderNotes();
    }
    
    // Функция для удаления заметки
    function deleteNote(index) {
        const notes = loadNotes();
        notes.splice(index, 1);
        saveNotes(notes);
        renderNotes();
    }
    
    // Загружаем и отображаем заметки при загрузке страницы
    renderNotes();
    
    // Обработчики для окна заметок
    notesBtn.addEventListener('click', function() {
        notesOverlay.classList.add('active');
        notesInput.focus();
    });
    
    notesClose.addEventListener('click', function() {
        notesOverlay.classList.remove('active');
    });
    
    // Закрытие по клику на overlay
    notesOverlay.addEventListener('click', function(e) {
        if (e.target === notesOverlay) {
            notesOverlay.classList.remove('active');
        }
    });
    
    // Добавление заметки по клику на кнопку "+"
    notesAddBtn.addEventListener('click', addNote);
    
    // Добавление заметки по нажатию Enter
    notesInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addNote();
        }
    });
    
    // Закрытие по Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && notesOverlay.classList.contains('active')) {
            notesOverlay.classList.remove('active');
        }
    });
});
