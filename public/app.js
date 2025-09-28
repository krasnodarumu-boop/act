// Глобальные переменные
let currentAct = null;
let yandexMap = null;
let placemark = null;
const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1-9jPHWaRrSdLDD0UBhlwPC2o_1nygvjdWPH-k7kgU_c/edit?usp=sharing';

// База данных методик
const methodologies = {
    "СТО ВНИИКР 2.007—2016": "Капровый жук Trogoderma granarium Everts. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.008—2016": "Калифорнийская щитовка Quadraspidiotus perniciosus (Comstock). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.009—2016": "Западный кукурузный жук Diabrotica virgifera virgifera Leconte. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.012—2016": "Западный цветочный трипс Frankliniella occidentalis (Pergande). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.018—2016": "Картофельная моль Phthorimaea operculella (Zeller). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.021—2016": "Американская белая бабочка Hyphantria cunea Drury. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.023—2016": "Средиземноморская плодовая муха Ceratitis capitata (Wiedemann). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.044—2016": "Южноамериканская томатная моль Tuta absoluta (Meyrick). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.050—2017": "Коричнево-мраморный клоп Halyomorpha halys Stal. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.053—2017": "Ясеневая изумрудная златка Agrilus planipennis Fairmaire. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 3.002—2016": "Возбудитель рака картофеля Synchytrium endobioticum (Schilbersky) Percival. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 3.011—2016": "Возбудитель индийской головни пшеницы Tilletia indica Mitra. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 4.003—2016": "Возбудитель бактериального ожога плодовых культур Erwinia amylovora (Burrill) Winslow et al. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 4.005—2016": "Возбудитель бурой гнили картофеля Ralstonia solanacearum (Smith) Yabuuchi et al. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 4.010—2016": "Возбудитель кольцевой бактериальной гнили картофеля Clavibacter michiganensis subsp. sepedonicus. Правила проведения фитосанитарных обследований",
    "СТО ВНИИКР 5.001—2016": "Вирус шарки слив Plum pox virus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 5.009—2016": "Вироид веретеновидности клубней картофеля Potato spindle tuber viroid. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 6.002—2016": "Золотистая картофельная нематода Globodera rostochiensis и бледная картофельная нематода Globodera pallida. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 6.005—2016": "Соевая нематода Heterodera glycines Ichinohe. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.002—2016": "Амброзия полыннолистная Ambrosia artemisiifolia Linnaeus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.003—2016": "Амброзия трехраздельная Ambrosia trifida Linnaeus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.004—2016": "Горчак ползучий Acroptilon repens (Linnaeus) de Candolle. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.005—2016": "Повилики рода Cuscuta Linnaeus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.006—2016": "Паслен колючий Solanum rostratum Dunal. Правила проведения карантинных фитосанитарных обследований"
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    document.getElementById('date').valueAsDate = new Date();
    document.getElementById('google-sheets-link').href = GOOGLE_SHEET_URL;
    
    try {
        const response = await fetch('/api/next-act-number');
        const data = await response.json();
        document.getElementById('next-act-number').textContent = data.nextActNumber;
    } catch (error) {
        document.getElementById('next-act-number').textContent = '383';
    }
    
    await loadJournal();
}

// Обновление информации о методике
function updateMethodologyInfo() {
    const objectType = document.getElementById('object-type').value;
    const methodInfo = document.getElementById('methodology-info');
    
    if (objectType && methodologies[objectType]) {
        document.getElementById('method-code').textContent = objectType;
        document.getElementById('method-name').textContent = methodologies[objectType];
        methodInfo.style.display = 'block';
    } else {
        methodInfo.style.display = 'none';
    }
}

// Функция для определения адреса по координатам
async function geocodeCoordinates(coordinates) {
    try {
        const response = await fetch(`/api/geocode?coordinates=${encodeURIComponent(coordinates)}`);
        const result = await response.json();
        
        if (result.success) {
            return result.address;
        }
        return null;
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
}

// Определение адреса по координатам
async function determineAddressFromCoordinates() {
    const coordinates = document.getElementById('product-coordinates').value;
    
    if (!coordinates) {
        showMessage('Сначала выберите координаты на карте', 'error');
        return;
    }
    
    showMessage('Определяем адрес...', 'info');
    
    const address = await geocodeCoordinates(coordinates);
    if (address) {
        document.getElementById('product-location').value = address;
        showMessage(`Адрес определен: ${address}`, 'success');
    } else {
        showMessage('Не удалось определить адрес по координатам', 'error');
    }
}

// Инициализация Яндекс.Карты
function initMap() {
    const mapContainer = document.getElementById('map-container');
    mapContainer.style.display = 'block';
    
    if (typeof ymaps === 'undefined') {
        showMessage('Ожидание загрузки карт...', 'info');
        setTimeout(initMap, 100);
        return;
    }
    
    ymaps.ready(function() {
        try {
            if (!yandexMap) {
                yandexMap = new ymaps.Map('yandex-map', {
                    center: [45.035, 41.98],
                    zoom: 9,
                    controls: ['zoomControl', 'typeSelector']
                });
                
                yandexMap.events.add('click', function(e) {
                    const coords = e.get('coords');
                    setCoordinates(coords);
                    
                    if (placemark) {
                        yandexMap.geoObjects.remove(placemark);
                    }
                    
                    placemark = new ymaps.Placemark(coords, {
                        balloonContent: `Выбранные координаты: ${coords[0].toFixed(6)}, ${coords[1].toFixed(6)}`
                    }, {
                        preset: 'islands#redIcon',
                        draggable: true
                    });
                    
                    placemark.events.add('dragend', function() {
                        const newCoords = placemark.geometry.getCoordinates();
                        setCoordinates(newCoords);
                    });
                    
                    yandexMap.geoObjects.add(placemark);
                    placemark.balloon.open();
                });
                
                showMessage('Карта загружена. Кликните на карте для выбора координат.', 'success');
            }
        } catch (error) {
            console.error('Error initializing map:', error);
            showMessage('Ошибка загрузки карты', 'error');
        }
    });
}

// Установка координат
async function setCoordinates(coords) {
    const coordinates = `${coords[0].toFixed(6)} ${coords[1].toFixed(6)}`;
    document.getElementById('product-coordinates').value = coordinates;
    document.getElementById('coordinates-display').textContent = coordinates;
    
    // Автоматически определяем адрес
    const address = await geocodeCoordinates(coordinates);
    if (address) {
        document.getElementById('product-location').value = address;
    }
}

// Использование текущего местоположения
function useCurrentLocation() {
    if (!navigator.geolocation) {
        showMessage('Геолокация не поддерживается вашим браузером', 'error');
        return;
    }
    
    showMessage('Определение вашего местоположения...', 'info');
    
    navigator.geolocation.getCurrentPosition(
        async function(position) {
            const coords = [position.coords.latitude, position.coords.longitude];
            await setCoordinates(coords);
            
            const mapContainer = document.getElementById('map-container');
            mapContainer.style.display = 'block';
            
            if (yandexMap) {
                yandexMap.setCenter(coords, 15);
                
                if (placemark) {
                    yandexMap.geoObjects.remove(placemark);
                }
                
                placemark = new ymaps.Placemark(coords, {
                    balloonContent: 'Ваше текущее местоположение',
                    iconCaption: 'Вы здесь'
                }, {
                    preset: 'islands#blueIcon',
                    draggable: true
                });
                
                placemark.events.add('dragend', function() {
                    const newCoords = placemark.geometry.getCoordinates();
                    setCoordinates(newCoords);
                });
                
                yandexMap.geoObjects.add(placemark);
                placemark.balloon.open();
                
                showMessage('Местоположение определено успешно', 'success');
            }
        },
        function(error) {
            let errorMessage = 'Ошибка определения местоположения: ';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Доступ к геолокации запрещен';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Информация о местоположении недоступна';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Время ожидания истекло';
                    break;
                default:
                    errorMessage += 'Неизвестная ошибка';
            }
            showMessage(errorMessage, 'error');
        }
    );
}

// Очистка координат
function clearCoordinates() {
    document.getElementById('product-coordinates').value = '';
    document.getElementById('coordinates-display').textContent = 'не выбраны';
    document.getElementById('product-location').value = '';
    
    if (placemark && yandexMap) {
        yandexMap.geoObjects.remove(placemark);
        placemark = null;
    }
    
    showMessage('Координаты очищены', 'info');
}

// Навигация по вкладкам
function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
    
    if (tabId === 'journal-tab') {
        loadJournal();
    }
}

// Обработка формы
document.getElementById('act-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const coordinates = document.getElementById('product-coordinates').value;
    const objectType = document.getElementById('object-type').value;
    const areaHectares = document.getElementById('area-hectares').value;
    
    if (!coordinates) {
        showMessage('Пожалуйста, выберите координаты на карте', 'error');
        return;
    }
    
    if (!objectType) {
        showMessage('Пожалуйста, выберите объект обследования', 'error');
        return;
    }
    
    if (!areaHectares || areaHectares <= 0) {
        showMessage('Пожалуйста, укажите площадь обследования', 'error');
        return;
    }
    
    currentAct = {
        date: document.getElementById('date').value,
        inspector: {
            name: document.getElementById('inspector-name').value,
            position: document.getElementById('inspector-position').value
        },
        objectType: objectType,
        areaHectares: parseFloat(areaHectares),
        product: {
            name: document.getElementById('product-name').value,
            quantity: document.getElementById('product-quantity').value,
            location: document.getElementById('product-location').value,
            coordinates: coordinates
        },
        laboratory: 'Краснодарский филиал ФГБУ «ВНИИЗЖ»',
        basis: 'распоряжение о проведении мониторинга карантинного фитосанитарного состояния от 09 октября 2024 г. № 900 строка 3420',
        methodology: methodologies[objectType] || ''
    };
    
    await saveToGoogleSheet();
});

// Сохранение в Google Таблицу
async function saveToGoogleSheet() {
    try {
        showMessage('Сохраняем акт в Google Таблицу...', 'info');
        
        const response = await fetch('/api/acts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(currentAct)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ошибка сервера: ${response.status} - ${errorText}`);
        }
        
        const result = await response.json();
        currentAct = result;
        
        showPreview(result.actNumber);
        
        if (result.savedToGoogle) {
            showMessage(`✅ Акт № ${result.actNumber} успешно сохранен в Google Таблицу!`, 'success');
        } else {
            showMessage(`⚠️ Акт № ${result.actNumber} сохранен локально`, 'info');
        }
        
        await loadJournal();
        
    } catch (error) {
        console.error('Error saving act:', error);
        showMessage('❌ Ошибка при сохранении: ' + error.message, 'error');
    }
}

// Показать превью акта
function showPreview(actNumber) {
    const date = new Date(currentAct.date);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('ru-RU', { month: 'long' });
    const year = date.getFullYear();
    
    const methodologyInfo = currentAct.methodology ? 
        `Методика отбора: ${currentAct.methodology}` : 
        'Методика отбора: в соответствии с установленными требованиями';
    
    const previewHTML = `
<div class="act-print">
    <div class="act-header">
        <div class="act-title"><strong>АКТ</strong></div>
        <div class="act-subtitle"><strong>ОТБОРА ПРОБ И (ИЛИ) ОБРАЗЦОВ</strong></div>
        <div class="act-subtitle"><strong>ПОДКАРАНТИННОЙ ПРОДУКЦИИ № ${actNumber}</strong></div>
    </div>
    
    <div class="act-date">«${day}» ${month} ${year} г.</div>
    
    <div class="act-body">
        <p class="act-paragraph">
            <strong>Мною, должностным лицом ${currentAct.inspector.position} ${currentAct.inspector.name},</strong>
        </p>
        
        <p class="act-paragraph">
            в присутствии владельца подкарантинной продукции (уполномоченного лица)<br>
            ________________________ [без участия] ________________________
        </p>
        
        <p class="act-paragraph">
            были отобраны пробы и (или) образцы: <strong>${currentAct.product.name}</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.quantity}</strong><br>
            Площадь обследования: <strong>${currentAct.areaHectares} га</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.location}, географические координаты ${currentAct.product.coordinates}</strong><br>
            место отбора пробы и (или) образца)
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.name}</strong><br>
            (наименование подкарантинной продукции)
        </p>
        
        <p class="act-paragraph">
            Направлены для лабораторных исследований в <strong>${currentAct.laboratory}</strong>
        </p>
        
        <div class="act-table">
            <div class="act-row">
                <div class="act-cell">${methodologyInfo}</div>
                <div class="act-cell"></div>
            </div>
        </div>
        
        <div class="act-signatures">
            <div class="signature-left">
                <p>Ознакомлен:</p>
                <p>Владелец подкарантинной продукции (уполномоченное лицо)</p>
                <p class="signature-line">________________________</p>
                <p>(подпись)</p>
            </div>
            
            <div class="signature-right">
                <p>Должностное лицо Россельхознадзора</p>
                <p>${currentAct.inspector.position}</p>
                <p class="signature-line">________________________</p>
                <p>${currentAct.inspector.name}</p>
                <p>(подпись)</p>
            </div>
        </div>
        
        <p class="act-basis">
            <strong>Основание: ${currentAct.basis}</strong>
        </p>
    </div>
</div>
    `;
    
    document.getElementById('act-preview').innerHTML = previewHTML;
    document.getElementById('preview-section').style.display = 'block';
    document.getElementById('act-form').style.display = 'none';
}

// Генерация PDF
function generatePDF() {
    if (!currentAct || !currentAct.actNumber) {
        showMessage('Сначала сохраните акт', 'error');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFont('helvetica');
    doc.setFontSize(12);
    
    const date = new Date(currentAct.date);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('ru-RU', { month: 'long' });
    const year = date.getFullYear();
    
    const text = `
АКТ ОТБОРА ПРОБ И (ИЛИ) ОБРАЗЦОВ
ПОДКАРАНТИННОЙ ПРОДУКЦИИ № ${currentAct.actNumber}

«${day}» ${month} ${year} г.

Мною, должностным лицом ${currentAct.inspector.position}
${currentAct.inspector.name},

были отобраны пробы и (или) образцы: ${currentAct.product.name}
Количество: ${currentAct.product.quantity}
Площадь обследования: ${currentAct.areaHectares} га
Место отбора: ${currentAct.product.location}
Координаты: ${currentAct.product.coordinates}

Направлены для лабораторных исследований в ${currentAct.laboratory}

Методика отбора: ${currentAct.methodology}

Основание: ${currentAct.basis}
    `;
    
    doc.text(text, 10, 10);
    doc.save(`akt_${currentAct.actNumber}.pdf`);
}

// Прямая печать на принтер
function printAct() {
    if (!currentAct || !currentAct.actNumber) {
        showMessage('Сначала сохраните акт', 'error');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    const date = new Date(currentAct.date);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('ru-RU', { month: 'long' });
    const year = date.getFullYear();
    
    printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Акт № ${currentAct.actNumber}</title>
    <meta charset="UTF-8">
    <style>
        @media print {
            body { margin: 0; padding: 20px; font-family: 'Times New Roman', serif; font-size: 12pt; }
            .no-print { display: none; }
        }
        body { font-family: 'Times New Roman', serif; font-size: 12pt; margin: 0; padding: 20px; }
        .act-title { text-align: center; font-weight: bold; text-transform: uppercase; margin-bottom: 10px; }
        .act-number { text-align: center; font-weight: bold; margin-bottom: 20px; }
        .act-date { text-align: left; margin-bottom: 30px; }
        .act-paragraph { margin: 15px 0; text-align: justify; }
        .signatures { display: flex; justify-content: space-between; margin-top: 100px; }
        .signature-left, .signature-right { width: 45%; }
        .signature-line { margin: 40px 0 10px 0; }
        button { margin: 20px; padding: 10px 20px; font-size: 14pt; }
    </style>
</head>
<body>
    <div class="act-title">АКТ</div>
    <div class="act-title">ОТБОРА ПРОБ И (ИЛИ) ОБРАЗЦОВ</div>
    <div class="act-title">ПОДКАРАНТИННОЙ ПРОДУКЦИИ</div>
    <div class="act-number">№ ${currentAct.actNumber}</div>
    
    <div class="act-date">«${day}» ${month} ${year} г.</div>
    
    <div class="act-body">
        <p class="act-paragraph">
            <strong>Мною, должностным лицом ${currentAct.inspector.position} ${currentAct.inspector.name},</strong>
        </p>
        
        <p class="act-paragraph">
            в присутствии владельца подкарантинной продукции (уполномоченного лица)<br>
            ________________________ [без участия] ________________________
        </p>
        
        <p class="act-paragraph">
            были отобраны пробы и (или) образцы: <strong>${currentAct.product.name}</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.quantity}</strong><br>
            Площадь обследования: <strong>${currentAct.areaHectares} га</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.location}, географические координаты ${currentAct.product.coordinates}</strong><br>
            (место отбора пробы и (или) образца)
        </p>
        
        <p class="act-paragraph">
            Направлены для лабораторных исследований в <strong>${currentAct.laboratory}</strong>
        </p>
        
        <div>Методика отбора: ${currentAct.methodology}</div>
        
        <div class="signatures">
            <div class="signature-left">
                <p>Ознакомлен:</p>
                <p>Владелец подкарантинной продукции (уполномоченное лицо)</p>
                <p class="signature-line">________________________</p>
                <p>(подпись)</p>
            </div>
            
            <div class="signature-right">
                <p>Должностное лицо Россельхознадзора</p>
                <p>${currentAct.inspector.position}</p>
                <p class="signature-line">________________________</p>
                <p>${currentAct.inspector.name}</p>
                <p>(подпись)</p>
            </div>
        </div>
        
        <p><strong>Основание: ${currentAct.basis}</strong></p>
    </div>
    
    <div class="no-print">
        <button onclick="window.print()">🖨️ Печатать</button>
        <button onclick="window.close()">✖️ Закрыть</button>
    </div>
    
    <script>setTimeout(() => window.print(), 500);</script>
</body>
</html>
    `);
    
    printWindow.document.close();
}

// Загрузка журнала
async function loadJournal() {
    try {
        const response = await fetch('/api/acts');
        if (!response.ok) throw new Error('Ошибка загрузки журнала');
        
        const journal = await response.json();
        displayJournal(journal);
        
    } catch (error) {
        console.error('Error loading journal:', error);
        document.getElementById('journal-content').innerHTML = 
            '<p>Журнал пуст или ошибка загрузки</p>';
    }
}

// Отображение журнала
function displayJournal(journal) {
    const journalContent = document.getElementById('journal-content');
    
    if (!journal || journal.length === 0) {
        journalContent.innerHTML = '<p>Журнал пуст. Создайте первый акт.</p>';
        return;
    }
    
    let html = '<table class="journal-table"><tr><th>№ акта</th><th>Дата</th><th>Объект</th><th>Площадь (га)</th><th>Место отбора</th><th>Действия</th></tr>';
    
    journal.sort((a, b) => b.actNumber - a.actNumber).forEach(act => {
        const objectName = act.objectType ? act.objectType.split(' ').slice(3).join(' ') : 'Не указан';
        
        html += `
            <tr>
                <td><strong>${act.actNumber}</strong></td>
                <td>${act.date}</td>
                <td>${objectName}</td>
                <td>${act.areaHectares || '0'}</td>
                <td>${act.product.location}</td>
                <td>
                    <button onclick="loadAct('${act.actNumber}')" class="small-button">Загрузить</button>
                    <button onclick="downloadActPDF('${act.actNumber}')" class="small-button">PDF</button>
                </td>
            </tr>
        `;
    });
    
    html += '</table>';
    journalContent.innerHTML = html;
}

// Загрузка акта из журнала
async function loadAct(actNumber) {
    try {
        const response = await fetch('/api/acts');
        if (!response.ok) throw new Error('Ошибка загрузки акта');
        
        const journal = await response.json();
        const act = journal.find(a => a.actNumber === actNumber);
        
        if (act) {
            document.getElementById('date').value = act.date;
            document.getElementById('inspector-name').value = act.inspector.name;
            document.getElementById('inspector-position').value = act.inspector.position;
            document.getElementById('object-type').value = act.objectType || '';
            document.getElementById('area-hectares').value = act.areaHectares || '';
            document.getElementById('product-name').value = act.product.name;
            document.getElementById('product-quantity').value = act.product.quantity;
            document.getElementById('product-location').value = act.product.location;
            document.getElementById('product-coordinates').value = act.product.coordinates;
            
            document.getElementById('coordinates-display').textContent = act.product.coordinates;
            updateMethodologyInfo();
            
            currentAct = act;
            showPreview(act.actNumber);
            showTab('form-tab');
            showMessage(`Акт № ${actNumber} загружен`, 'success');
        }
    } catch (error) {
        showMessage('Ошибка загрузки акта: ' + error.message, 'error');
    }
}

function downloadActPDF(actNumber) {
    loadAct(actNumber);
    setTimeout(() => {
        if (currentAct && currentAct.actNumber === actNumber) {
            generatePDF();
        }
    }, 1000);
}

// Экспорт в Excel
function exportToExcel() {
    window.open(GOOGLE_SHEET_URL, '_blank');
    showMessage('Для экспорта откройте Google Таблицу', 'info');
}

// Управление сообщениями
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + type;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Новый акт
function newAct() {
    document.getElementById('act-form').reset();
    document.getElementById('date').valueAsDate = new Date();
    document.getElementById('preview-section').style.display = 'none';
    document.getElementById('act-form').style.display = 'block';
    document.getElementById('map-container').style.display = 'none';
    document.getElementById('coordinates-display').textContent = 'не выбраны';
    document.getElementById('methodology-info').style.display = 'none';
    currentAct = null;
    
    if (placemark && yandexMap) {
        yandexMap.geoObjects.remove(placemark);
        placemark = null;
    }
    
    fetch('/api/next-act-number')
        .then(response => response.json())
        .then(data => {
            document.getElementById('next-act-number').textContent = data.nextActNumber;
        });
    
    showMessage('Готово к созданию нового акта', 'success');
}