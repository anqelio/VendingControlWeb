document.addEventListener('DOMContentLoaded', function() {
    const calendarDisplay = document.getElementById('calendar-display');
    const periodTitle = document.getElementById('period-title');
    const prevBtn = document.getElementById('prev-period');
    const nextBtn = document.getElementById('next-period');
    const modeButtons = document.querySelectorAll('.mode-btn');
    const periodButtons = document.querySelectorAll('.period-btn');
    const taFilter = document.querySelector('.ta-filter');

    let currentDate = new Date();
    let currentMode = 'all';
    let currentPeriod = 'month';
    let selectedTA = null;

    let testEvents
    let promise

    async function loadVendingMachines() {
        const response = await fetch('http://127.0.0.1:8001/vending_machines')
        if (response.ok) {
            let data = await response.json()
            testEvents = data.items
            populateTAFilter()
        }
        renderCalendar()
    }

    function populateTAFilter() {
        while (taFilter.options.length > 1) {
            taFilter.remove(1);
        }
        const taNames = [...new Set(testEvents.map(event => event.name_machine))];
        taNames.sort();
        taNames.forEach(name_machine => {
            const option = document.createElement('option');
            option.value = name_machine;
            option.textContent = name_machine;
            taFilter.appendChild(option);
        });
    }

    function initCalendar() {
        setupEventListeners();
        loadVendingMachines()
    }

    initCalendar();
    
    function setupEventListeners() {
        prevBtn.addEventListener('click', () => {
            navigatePeriod(-1);
        });
        
        nextBtn.addEventListener('click', () => {
            navigatePeriod(1);
        });
        
        modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                modeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMode = btn.dataset.mode;
                taFilter.style.display = currentMode === 'single' ? 'block' : 'none';
                if (currentMode === 'all') {
                    selectedTA = null;
                    taFilter.value = '';
                }
                
                renderCalendar();
            });
        });

        periodButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                periodButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentPeriod = btn.dataset.period;
                renderCalendar();
            });
        });
        
        taFilter.addEventListener('change', (e) => {
            selectedTA = e.target.value || null;
            renderCalendar();
        });
    }
    
    function navigatePeriod(direction) {
        switch(currentPeriod) {
            case 'week':
                currentDate.setDate(currentDate.getDate() + (direction * 7));
                break;
            case 'month':
                currentDate.setMonth(currentDate.getMonth() + direction);
                break;
            case 'year':
                currentDate.setFullYear(currentDate.getFullYear() + direction);
                break;
        }
        renderCalendar();
    }
    
    function renderCalendar() {
        updateTitle();
        
        switch(currentPeriod) {
            case 'week':
                renderWeekCalendar();
                break;
            case 'month':
                renderMonthCalendar();
                break;
            case 'year':
                renderYearCalendar();
                break;
        }
    }
    
    function updateTitle() {
        const formatter = new Intl.DateTimeFormat('ru-RU', {
            month: 'long',
            year: 'numeric'
        });
        periodTitle.textContent = formatter.format(currentDate);
    }
    
    function renderMonthCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const firstDayOfWeek = (firstDay.getDay() + 6) % 7; // Пн = 0
        
        let html = `
            <div class="month-calendar">
                <div class="weekdays">
                    <div>Пн</div><div>Вт</div><div>Ср</div><div>Чт</div><div>Пт</div><div>Сб</div><div>Вс</div>
                </div>
                <div class="days">
        `;
        for (let i = 0; i < firstDayOfWeek; i++) {
            html += `<div class="day-cell"></div>`;
        }
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const events = getEventsForDate(date);
            
            html += `
                <div class="day-cell" data-date="${date.toISOString().split('T')[0]}">
                    <div class="day-number">${day}</div>
                    ${renderEventMarkers(events)}
                </div>
            `;
        }
        
        html += `</div></div>`;
        calendarDisplay.innerHTML = html;

        addTooltipListeners();
    }
    
    function renderYearCalendar() {
        const year = currentDate.getFullYear();
        let html = '<div class="year-calendar">';
        
        for (let month = 0; month < 12; month++) {
            const monthDate = new Date(year, month, 1);
            const monthName = monthDate.toLocaleString('ru-RU', { month: 'long' });
            
            html += `
                <div class="month-block">
                    <div class="month-title">${monthName}</div>
                    <div class="month-days">
                        ${renderMonthMiniCalendar(year, month)}
                    </div>
                </div>
            `;
        }
        
        html += '</div>';
        calendarDisplay.innerHTML = html;
    }
    
    function renderMonthMiniCalendar(year, month) {
        const lastDay = new Date(year, month + 1, 0);
        let html = '';
        
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const events = getEventsForDate(date);
            
            if (events.length > 0) {
                const color = getEventColor(events[0]);
                html += `<span class="event-marker ${color}" 
                             title="${events.length} событий"
                             data-date="${date.toISOString().split('T')[0]}"></span>`;
            }
        }
        
        return html;
    }
    
    function getEventsForDate(date) {
        return testEvents.filter(event => {
            const eventDate = new Date(event.next_verification_date);
            const dateMatches = eventDate.toDateString() === date.toDateString();
            
            if (selectedTA) {
                return dateMatches && event.name_machine === selectedTA;
            }
            
            return dateMatches;
        });
    }
    
    function getEventColor(event) {
        const today = new Date();
        const eventDate = new Date(event.next_verification_date);
        const diffDays = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) return 'red';
        if (diffDays <= 5) return 'yellow';
        return 'green';
    }
    
    function renderEventMarkers(events) {
        if (events.length === 0) return '';
        
        const colors = events.map(e => getEventColor(e));
        return colors.map(color => 
            `<span class="event-marker ${color}" title="${events.length} событий"></span>`
        ).join('');
    }
    
    function addTooltipListeners() {
        const dayCells = document.querySelectorAll('.day-cell[data-date]');
        
        dayCells.forEach(cell => {
            const date = cell.dataset.date;
            let events = getEventsForDate(new Date(date));
            
            if (events.length > 0) {
                cell.addEventListener('mouseenter', (e) => {
                    showTooltip(e, events);
                });
                
                cell.addEventListener('mouseleave', () => {
                    hideTooltip();
                });
            }
        });
    }
    
    function showTooltip(event, events) {
        hideTooltip();

        const tooltip = document.createElement('div');
        tooltip.className = 'event-tooltip show';
        tooltip.innerHTML = `
            <div class="event-date">${new Date(events[0].next_verification_date).toLocaleDateString('ru-RU')}</div>
            ${events.map(e => `
                <div class="event-info">
                    <strong>${e.name_machine}</strong><br>
                    Место: ${e.address}<br>
                    Франчайзер: ${e.producer}<br>
                    Тип: ${getEventColor(e) === 'red' ? 'Просрочено' : 
                           getEventColor(e) === 'yellow' ? 'Скоро ТО' : 'Плановое ТО'}
                </div>
            `).join('')}
        `;
        
        document.body.appendChild(tooltip);
        const rect = event.target.getBoundingClientRect();
        tooltip.style.top = `${rect.bottom + window.scrollY + 5}px`;
        tooltip.style.left = `${rect.left + window.scrollX}px`;
    }
    
    function hideTooltip() {
        const tooltip = document.querySelector('.event-tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
});