// ─── DATA ──────────────────────────────────
    const services = [
        { id: 1, name: 'Manicura', icon: '✨', price: '$25', duration: '45 min', description: 'Diseño y cuidado de uñas naturales con acabado perfecto' },
        { id: 2, name: 'Pedicura Spa', icon: '🦶', price: '$35', duration: '60 min', description: 'Ritual completo de hidratación y cuidado de pies' },
        { id: 3, name: 'Extensiones de Uñas', icon: '💎', price: '$55', duration: '90 min', description: 'Uñas acrílicas o gel con diseño personalizado' },
        { id: 4, name: 'Masaje Relajante', icon: '🧘', price: '$65', duration: '60 min', description: 'Masaje corporal de relajación profunda' },
        { id: 5, name: 'Maquillaje Profesional', icon: '👄', price: '$45', duration: '60 min', description: 'Maquillaje de eventos, bodas y ocasiones especiales' },
        { id: 6, name: 'Tratamiento Facial', icon: '🌸', price: '$60', duration: '75 min', description: 'Limpieza, hidratación y rejuvenecimiento facial' },
    ];

    const specialists = [
        { id: 1, name: 'María R.', role: 'Nail Art', avatar: '👩‍🦱' },
        { id: 2, name: 'Sofía M.', role: 'Esteticista', avatar: '👩‍🦰' },
        { id: 3, name: 'Valeria C.', role: 'Maquillaje', avatar: '👩' },
        { id: 4, name: 'Sin preferencia', role: 'Cualquiera', avatar: '⭐' },
    ];

    // ─── STATE ─────────────────────────────────
    let currentSection = null;
    let currentStep = 1;
    let selectedService = null;
    let selectedSpecialist = null;
    let selectedDate = null;
    let selectedTime = null;
    let calDate = new Date();
    let formData = {};

    // ─── NAVIGATION ────────────────────────────
    const homeView = document.getElementById('homeView');
    const sectionsContainer = document.getElementById('sectionsContainer');
    const navBtns = document.querySelectorAll('.nav-btn:not([data-mobile])');
    const mobileNavBtns = document.querySelectorAll('.nav-btn[data-mobile]');

    function showHome() {
        homeView.style.display = '';
        sectionsContainer.style.display = 'none';
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        navBtns.forEach(b => b.classList.remove('active'));
        currentSection = null;
        window.scrollTo(0,0);
    }

    function showSection(id) {
        homeView.style.display = 'none';
        sectionsContainer.style.display = '';
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
        navBtns.forEach(b => { b.classList.toggle('active', b.dataset.section === id); });
        currentSection = id;
        window.scrollTo(0,0);
        if (id === 'services') renderServicesGrid();
    }

    function goToServices() {
        showSection('services');
        resetBooking();
        renderServicesGrid();
    }

    function mobileGoBook() {
        closeMobileMenu();
        goToServices();
    }

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => showSection(btn.dataset.section));
    });

    mobileNavBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            closeMobileMenu();
            showSection(btn.dataset.section);
        });
    });

    // Hamburger
    document.getElementById('menuBtn').addEventListener('click', () => {
        document.getElementById('mobileNav').classList.add('open');
    });
    document.getElementById('mobileClose').addEventListener('click', closeMobileMenu);
    function closeMobileMenu() {
        document.getElementById('mobileNav').classList.remove('open');
    }

    // Init
    homeView.style.display = '';
    sectionsContainer.style.display = 'none';

    // ─── SERVICES GRID ─────────────────────────
    function renderServicesGrid() {
        const sv = document.getElementById('servicesView');
        const bf = document.getElementById('bookingForm');
        sv.style.display = '';
        bf.innerHTML = '';
        sv.innerHTML = services.map(s => `
            <div class="service-card" onclick="selectService(${s.id})">
                <span class="service-icon">${s.icon}</span>
                <h4>${s.name}</h4>
                <p>${s.description}</p>
                <div class="service-meta">
                    <span class="service-duration">⏱ ${s.duration}</span>
                </div>
                <span class="service-btn">Reservar ahora →</span>
            </div>
        `).join('');
    }

    function selectService(id) {
        selectedService = services.find(s => s.id === id);
        formData = { service: selectedService.name, price: selectedService.price };
        document.getElementById('servicesView').style.display = 'none';
        renderStep2();
    }

    // ─── STEP 2: DATE / TIME / SPECIALIST ──────
    function renderStep2() {
        currentStep = 2;
        const bf = document.getElementById('bookingForm');
        bf.innerHTML = `
            ${stepsBar(2)}
            <button class="back-btn" onclick="backToServices()">← Volver a servicios</button>
            <div class="booking-wrapper">
                <!-- Specialist -->
                <div class="booking-card">
                    <h4>Elige tu especialista</h4>
                    <div class="specialist-grid" id="specialistGrid"></div>
                </div>
                <!-- Calendar -->
                <div class="booking-card">
                    <h4>Selecciona tu fecha</h4>
                    <div class="cal-header">
                        <span id="monthYear" style="font-size:15px;letter-spacing:1px;"></span>
                        <div class="cal-nav">
                            <button onclick="prevMonth()">‹</button>
                            <button onclick="nextMonth()">›</button>
                        </div>
                    </div>
                    <div class="weekdays">
                        ${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].map(d=>`<div class="weekday">${d}</div>`).join('')}
                    </div>
                    <div class="calendar-days" id="calendarDays"></div>
                </div>
                <!-- Time -->
                <div class="booking-card" id="timeCard" style="display:none;">
                    <h4>Selecciona tu hora</h4>
                    <div class="time-grid" id="timeGrid"></div>
                </div>
                <!-- Summary -->
                <div class="booking-summary" id="bookingSummary">
                    <div class="summary-title">Resumen de tu cita</div>
                    <div class="summary-item"><span class="summary-label">Servicio</span><span class="summary-value" id="sumService">${selectedService.name}</span></div>
                    <div class="summary-item"><span class="summary-label">Precio</span><span class="summary-value" id="sumPrice">${selectedService.price}</span></div>
                    <div class="summary-item"><span class="summary-label">Especialista</span><span class="summary-value" id="sumSpecialist">–</span></div>
                    <div class="summary-item"><span class="summary-label">Fecha</span><span class="summary-value" id="sumDate">–</span></div>
                    <div class="summary-item"><span class="summary-label">Hora</span><span class="summary-value" id="sumTime">–</span></div>
                </div>
                <button class="continue-btn" id="continueBtn" onclick="goToStep3()" disabled>Continuar con mis datos</button>
            </div>
        `;
        renderSpecialists();
        renderCalendar();
    }

    function renderSpecialists() {
        const grid = document.getElementById('specialistGrid');
        if (!grid) return;
        grid.innerHTML = specialists.map(sp => `
            <div class="specialist-card ${selectedSpecialist?.id === sp.id ? 'selected' : ''}" onclick="selectSpecialist(${sp.id})">
                <div class="specialist-avatar">${sp.avatar}</div>
                <div class="specialist-name">${sp.name}</div>
                <div class="specialist-role">${sp.role}</div>
            </div>
        `).join('');
    }

    function selectSpecialist(id) {
        selectedSpecialist = specialists.find(s => s.id === id);
        formData.specialist = selectedSpecialist.name;
        const el = document.getElementById('sumSpecialist');
        if (el) el.textContent = selectedSpecialist.name;
        renderSpecialists();
        // Refrescar horarios según disponibilidad de esta especialista
        if (selectedDate) renderTimeGrid();
        checkStep2();
    }

    // Calendar
    function renderCalendar() {
        const yr = calDate.getFullYear();
        const mo = calDate.getMonth();
        const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
        const el = document.getElementById('monthYear');
        if (el) el.textContent = `${months[mo]} ${yr}`;
        const firstDay = new Date(yr, mo, 1).getDay();
        const daysInMonth = new Date(yr, mo+1, 0).getDate();
        const prevDays = new Date(yr, mo, 0).getDate();
        const today = new Date(); today.setHours(0,0,0,0);
        let html = '';
        for (let i = firstDay-1; i >= 0; i--) html += `<button class="day-btn disabled">${prevDays-i}</button>`;
        for (let d = 1; d <= daysInMonth; d++) {
            const dt = new Date(yr, mo, d);
            const isSunday = dt.getDay() === 0;
            const isDisabled = dt < today || isSunday;
            const dateStr = dt.toISOString().split('T')[0];
            const isSel = selectedDate === dateStr;
            const isToday = dt.getTime() === today.getTime();
            html += `<button class="day-btn ${isDisabled?'disabled':''} ${isSel?'selected':''} ${isToday&&!isSel?'today':''} ${isSunday?'sunday':''}"
                ${isDisabled?'disabled':''} onclick="${isDisabled?'':'pickDate(\''+dateStr+'\')'}">${d}</button>`;
        }
        const remain = 42 - (firstDay + daysInMonth);
        for (let d = 1; d <= remain; d++) html += `<button class="day-btn disabled">${d}</button>`;
        const cal = document.getElementById('calendarDays');
        if (cal) cal.innerHTML = html;
    }
    function prevMonth() { calDate.setMonth(calDate.getMonth()-1); renderCalendar(); }
    function nextMonth() { calDate.setMonth(calDate.getMonth()+1); renderCalendar(); }

    function pickDate(dateStr) {
        selectedDate = dateStr;
        formData.date = dateStr;
        const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
        const friendly = new Date(dateStr + 'T12:00:00').toLocaleDateString('es-ES', opts);
        formData.dateFriendly = friendly;
        const el = document.getElementById('sumDate');
        if (el) el.textContent = friendly;
        renderCalendar();
        // Show time card now that a date is selected
        const tc = document.getElementById('timeCard');
        if (tc) { tc.style.display = ''; tc.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
        renderTimeGrid();
        checkStep2();
    }

    function getOccupiedSlots(specialistName, date) {
        if (!specialistName || !date) return new Set();
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        const occupied = new Set();
        appts.forEach(a => {
            if (
                a.date === date &&
                a.specialist === specialistName &&
                a.status !== 'no-presento' &&
                a.time
            ) {
                occupied.add(a.time);
            }
        });
        return occupied;
    }

    function renderTimeGrid() {
        const slots = [
            { val:'09:00', label:'9:00 AM' },
            { val:'10:00', label:'10:00 AM' },
            { val:'11:00', label:'11:00 AM' },
            { val:'12:00', label:'12:00 PM' },
            { val:'13:00', label:'1:00 PM' },
            { val:'14:00', label:'2:00 PM' },
            { val:'15:00', label:'3:00 PM' },
            { val:'16:00', label:'4:00 PM' },
            { val:'17:00', label:'5:00 PM' },
        ];
        const grid = document.getElementById('timeGrid');
        if (!grid) return;

        const occupied = getOccupiedSlots(selectedSpecialist?.name, selectedDate);

        // Si el horario seleccionado quedó ocupado, deseleccionarlo
        if (selectedTime && occupied.has(selectedTime)) {
            selectedTime = null;
            formData.time = null;
            formData.timeLabel = null;
            const el = document.getElementById('sumTime');
            if (el) el.textContent = '–';
        }

        grid.innerHTML = slots.map(s => {
            const isOccupied = occupied.has(s.val);
            const isSelected = selectedTime === s.val;
            if (isOccupied) {
                return `<button class="time-btn unavailable" disabled title="No disponible">${s.label}</button>`;
            }
            return `<button class="time-btn ${isSelected ? 'selected' : ''}" onclick="pickTime('${s.val}','${s.label}')">${s.label}</button>`;
        }).join('');
    }

    function pickTime(val, label) {
        selectedTime = val;
        formData.time = val;
        formData.timeLabel = label;
        const el = document.getElementById('sumTime');
        if (el) el.textContent = label;
        renderTimeGrid();
        checkStep2();
    }

    function checkStep2() {
        const btn = document.getElementById('continueBtn');
        if (!btn) return;
        btn.disabled = !(selectedDate && selectedTime && selectedSpecialist);
    }

    function goToStep3() {
        if (!selectedDate || !selectedTime || !selectedSpecialist) return;
        renderStep3();
    }

    // ─── STEP 3: CONTACT INFO ──────────────────
    function renderStep3() {
        currentStep = 3;
        const bf = document.getElementById('bookingForm');
        bf.innerHTML = `
            ${stepsBar(3)}
            <button class="back-btn" onclick="renderStep2()">← Volver</button>
            <div class="booking-wrapper">
                <div class="booking-card">
                    <h4>Tus datos de contacto</h4>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Nombre completo *</label>
                            <input type="text" id="f_name" placeholder="María González" oninput="liveValidate()">
                            <div class="field-error" id="err_name">Por favor ingresa tu nombre</div>
                        </div>
                        <div class="form-group">
                            <label>Teléfono / WhatsApp *</label>
                            <input type="tel" id="f_phone" placeholder="+1 809 555-0000" oninput="liveValidate()">
                            <div class="field-error" id="err_phone">Número de teléfono inválido</div>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Notas adicionales (opcional)</label>
                        <textarea id="f_notes" placeholder="Algún diseño especial, alergia a productos, etc."></textarea>
                    </div>
                </div>

                <div class="booking-summary">
                    <div class="summary-title">Resumen de tu cita</div>
                    <div class="summary-item"><span class="summary-label">Servicio</span><span class="summary-value">${selectedService.name}</span></div>
                    <div class="summary-item"><span class="summary-label">Precio</span><span class="summary-value">${selectedService.price}</span></div>
                    <div class="summary-item"><span class="summary-label">Especialista</span><span class="summary-value">${selectedSpecialist?.name}</span></div>
                    <div class="summary-item"><span class="summary-label">Fecha</span><span class="summary-value">${formData.dateFriendly}</span></div>
                    <div class="summary-item"><span class="summary-label">Hora</span><span class="summary-value">${formData.timeLabel}</span></div>
                </div>

                <p style="font-size:11px;color:var(--muted);text-align:center;margin-bottom:16px;letter-spacing:1px;">
                    Al confirmar, aceptas nuestra <a href="#" style="color:var(--gold);">política de cancelación</a>.
                </p>
                <div style="background:var(--gold-dim);border:1px solid rgba(201,168,76,0.3);padding:14px 18px;margin-bottom:16px;font-size:12px;color:var(--gold);line-height:1.8;text-align:center;">
                    ⚠️ Cancelaciones con menos de 24 horas generan un cargo del 50%. Escríbenos al WhatsApp para cambios.
                </div>
                <button class="submit-btn" id="submitBtn" onclick="submitBooking()" disabled>✅ Confirmar mi reserva</button>
            </div>
        `;
    }

    function liveValidate() {
        const name = document.getElementById('f_name')?.value.trim() || '';
        const phone = document.getElementById('f_phone')?.value.trim() || '';
        const phoneOk = phone.replace(/[\s\-\(\)\+]/g,'').length >= 7;
        const btn = document.getElementById('submitBtn');
        if (btn) btn.disabled = !(name && phoneOk);
    }

    function validateAll() {
        let ok = true;
        const name = document.getElementById('f_name')?.value.trim() || '';
        const phone = document.getElementById('f_phone')?.value.trim() || '';

        if (!name) { showErr('f_name','err_name'); ok=false; } else hideErr('f_name','err_name');
        const phoneOk = phone.replace(/[\s\-\(\)\+]/g,'').length >= 7;
        if (!phoneOk) { showErr('f_phone','err_phone'); ok=false; } else hideErr('f_phone','err_phone');
        return ok;
    }

    function showErr(inputId, errId) {
        document.getElementById(inputId)?.classList.add('error');
        document.getElementById(errId)?.classList.add('show');
    }
    function hideErr(inputId, errId) {
        document.getElementById(inputId)?.classList.remove('error');
        document.getElementById(errId)?.classList.remove('show');
    }

    function submitBooking() {
        if (!validateAll()) return;
        formData.name = document.getElementById('f_name').value.trim();
        formData.phone = document.getElementById('f_phone').value.trim();
        formData.notes = document.getElementById('f_notes')?.value.trim() || '';
        renderConfirmation();
    }

    // ─── CONFIRMATION ──────────────────────────
    function renderConfirmation() {
        const refNum = '#GB-' + Math.random().toString(36).substr(2,8).toUpperCase();
        formData.ref = refNum;
        formData.status = 'pendiente';
        formData.timestamp = new Date().toISOString();

        // Save appointment to localStorage
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        appts.push({ id: Date.now(), ...formData });
        localStorage.setItem('glamour_citas', JSON.stringify(appts));


        // Build full WhatsApp message for the salon owner
        const waMsg = encodeURIComponent(
`✅ *NUEVA CITA CONFIRMADA* — Glamour Nails Center

📋 *Ref:* ${refNum}
👤 *Cliente:* ${formData.name}
📱 *Teléfono:* ${formData.phone}
💅 *Servicio:* ${formData.service} — ${formData.price}
👩 *Especialista:* ${formData.specialist}
📅 *Fecha:* ${formData.dateFriendly}
⏰ *Hora:* ${formData.timeLabel}${formData.notes ? `\n📝 *Notas:* ${formData.notes}` : ''}

_Confirma esta cita respondiendo este mensaje._`
        );

        const bf = document.getElementById('bookingForm');
        bf.innerHTML = `
            <div class="confirmation">
                <div class="confirm-check">✓</div>
                <div class="confirm-number">${refNum}</div>
                <div class="confirm-number-label">Número de reserva</div>
                <h3>¡Reserva Confirmada!</h3>
                <p>Toca el botón de abajo para enviarnos tu cita por WhatsApp y quedará registrada.</p>
                <div class="confirm-details">
                    <p><strong>Servicio:</strong> ${formData.service} — ${formData.price}</p>
                    <p><strong>Especialista:</strong> ${formData.specialist}</p>
                    <p><strong>Fecha:</strong> ${formData.dateFriendly}</p>
                    <p><strong>Hora:</strong> ${formData.timeLabel}</p>
                    <p><strong>Cliente:</strong> ${formData.name}</p>
                    <p><strong>Teléfono:</strong> ${formData.phone}</p>
                    ${formData.notes ? `<p><strong>Notas:</strong> ${formData.notes}</p>` : ''}
                </div>
                <div class="confirm-note">
                    <strong>Recuerda:</strong><br>
                    · Llega 10 minutos antes de tu cita<br>
                    · Cancelaciones: al menos 24 horas de anticipación<br>
                    · Para cambios escríbenos al WhatsApp
                </div>
                <a href="https://wa.me/18094981301?text=${waMsg}" target="_blank" style="display:block;margin-bottom:16px;">
                    <button class="submit-btn" style="background:#25D366;font-size:13px;">💬 Confirmar por WhatsApp</button>
                </a>
                <button class="submit-btn" style="background:none;border:1px solid var(--border);color:var(--text);" onclick="resetBooking()">Hacer otra reserva</button>
            </div>
        `;
        window.scrollTo(0,0);
    }

    // ─── HELPERS ───────────────────────────────
    function stepsBar(active) {
        const labels = ['Servicio', 'Fecha & Hora', 'Tus datos'];
        let html = '<div style="display:flex;align-items:flex-start;margin-bottom:48px;">';
        for (let i = 1; i <= 3; i++) {
            const cls = i < active ? 'done' : i === active ? 'active' : '';
            html += `
                <div style="display:flex;flex-direction:column;align-items:center;flex:${i<3?0:0};">
                    <div class="step-dot ${cls}">${i < active ? '✓' : i}</div>
                    <div class="step-label" style="margin-top:8px;font-size:9px;letter-spacing:1px;color:${i===active?'var(--gold)':'var(--muted)'};">${labels[i-1]}</div>
                </div>
                ${i < 3 ? `<div class="step-line ${i < active ? 'done' : ''}" style="margin-top:15px;"></div>` : ''}
            `;
        }
        html += '</div>';
        return html;
    }

    function backToServices() {
        resetBooking();
        document.getElementById('servicesView').style.display = '';
        document.getElementById('bookingForm').innerHTML = '';
    }

    function resetBooking() {
        currentStep = 1;
        selectedService = null;
        selectedSpecialist = null;
        selectedDate = null;
        selectedTime = null;
        calDate = new Date();
        formData = {};
        document.getElementById('servicesView').style.display = '';
        const bf = document.getElementById('bookingForm');
        if (bf) bf.innerHTML = '';
        window.scrollTo(0, 0);
    }

    // ─── TOAST ─────────────────────────────────
    function showToast(msg) {
        const t = document.getElementById('toast');
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 3000);
    }

    // ─── CITAS PANEL ───────────────────────────
    const CITAS_PIN = '0923'; // Cambia este PIN

    let secretBuffer = '';
    let secretTimer = null;
    document.addEventListener('keydown', function(e) {
        // No activar si el foco está en un input/textarea/select
        const tag = document.activeElement?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (['1','2','3','4','5','6','7','8','9','0'].includes(e.key)) {
            secretBuffer += e.key;
            clearTimeout(secretTimer);
            secretTimer = setTimeout(() => { secretBuffer = ''; }, 2000);
            if (secretBuffer.endsWith('1234')) {
                secretBuffer = '';
                openCitasModal();
            }
        }
    });

    function openCitasModal() {
        document.getElementById('citasModal').style.display = 'block';
        document.body.style.overflow = 'hidden';
        document.getElementById('citasLoginWrap').style.display = '';
        document.getElementById('citasPanelWrap').style.display = 'none';
        document.getElementById('citasPin').value = '';
        if (document.getElementById('citasPinError')) document.getElementById('citasPinError').style.display = 'none';
        setTimeout(() => document.getElementById('citasPin').focus(), 100);
    }

    function closeCitasModal() {
        document.getElementById('citasModal').style.display = 'none';
        document.body.style.overflow = '';
    }

    let citasFilter = 'todas';
    let showAddForm = false;
    let activeTab = 'citas'; // 'citas' | 'registro'
    let finPeriod = 'semana';
    let finWeekOffset = 0;
    let finMonthOffset = 0;
    let finYearOffset = 0;

    function checkCitasPin() {
        const pin = document.getElementById('citasPin').value;
        if (pin === CITAS_PIN) {
            document.getElementById('citasLoginWrap').style.display = 'none';
            document.getElementById('citasPanelWrap').style.display = '';
            renderCitasPanel();
        } else {
            document.getElementById('citasPinError').style.display = 'block';
            document.getElementById('citasPin').value = '';
        }
    }

    // ─── HELPERS ───────────────────────────────
    function parsePrecio(val) {
        if (!val && val !== 0) return 0;
        return parseFloat(String(val).replace(/[^0-9.]/g, '')) || 0;
    }
    function formatPrecio(num) {
        if (!num || num === 0) return '–';
        return '$' + Number(num).toFixed(2);
    }
    function sourceLabel(src) {
        const map = { web: 'Web', whatsapp: 'WhatsApp', presencial: 'Presencial', telefono: 'Teléfono' };
        return map[src] || src || 'Web';
    }

    // ─── CUSTOM DATE PICKER ────────────────────
    let cdpState = {}; // { pickerId, year, month, targetInput, displayInput }

    function toggleDatePicker(pickerId) {
        const el = document.getElementById(pickerId);
        if (!el) return;
        const isOpen = el.style.display !== 'none';
        // Close all pickers first
        document.querySelectorAll('.custom-datepicker').forEach(d => d.style.display = 'none');
        if (!isOpen) {
            if (!cdpState[pickerId]) {
                const now = new Date();
                cdpState[pickerId] = { year: now.getFullYear(), month: now.getMonth() };
            }
            renderDatePicker(pickerId);
            el.style.display = 'block';
        }
    }

    function renderDatePicker(pickerId) {
        const el = document.getElementById(pickerId);
        if (!el) return;
        const state = cdpState[pickerId];
        const { year, month } = state;
        const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
        const today = new Date();
        const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrev = new Date(year, month, 0).getDate();

        // Get current selected
        let selectedDateStr = '';
        if (pickerId === 'nf-datepicker') {
            selectedDateStr = document.getElementById('nf-date').value;
        } else if (pickerId === 'reg-datepicker') {
            selectedDateStr = document.getElementById('reg-fecha').value;
        }

        let days = '';
        // Prev month fill (week starts Monday)
        const startDay = (firstDay === 0 ? 7 : firstDay) - 1;
        for (let i = startDay - 1; i >= 0; i--) {
            days += `<div class="cdp-day other-month">${daysInPrev - i}</div>`;
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const isSelected = dateStr === selectedDateStr;
            days += `<div class="cdp-day${isToday?' today':''}${isSelected?' selected':''}" onclick="selectDate('${pickerId}','${dateStr}')">${d}</div>`;
        }
        // Next month fill
        const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;
        const remaining = totalCells - startDay - daysInMonth;
        for (let d = 1; d <= remaining; d++) {
            days += `<div class="cdp-day other-month">${d}</div>`;
        }

        el.innerHTML = `
            <div class="cdp-header">
                <button class="cdp-nav" onclick="cdpNav('${pickerId}',-1)">‹</button>
                <span class="cdp-month-label">${monthNames[month]} ${year}</span>
                <button class="cdp-nav" onclick="cdpNav('${pickerId}',1)">›</button>
            </div>
            <div class="cdp-weekdays">
                <span>Lu</span><span>Ma</span><span>Mi</span><span>Ju</span><span>Vi</span><span>Sa</span><span>Do</span>
            </div>
            <div class="cdp-days">${days}</div>
        `;
    }

    function cdpNav(pickerId, dir) {
        const state = cdpState[pickerId];
        state.month += dir;
        if (state.month > 11) { state.month = 0; state.year++; }
        if (state.month < 0) { state.month = 11; state.year--; }
        renderDatePicker(pickerId);
    }

    function selectDate(pickerId, dateStr) {
        // dateStr = YYYY-MM-DD
        const [y, m, d] = dateStr.split('-');
        const display = `${d}/${m}/${y}`;
        if (pickerId === 'nf-datepicker') {
            document.getElementById('nf-date').value = dateStr;
            document.getElementById('nf-date-display').value = display;
        } else if (pickerId === 'reg-datepicker') {
            document.getElementById('reg-fecha').value = dateStr;
            document.getElementById('reg-fecha-display').value = display;
        }
        document.getElementById(pickerId).style.display = 'none';
        // Re-render to show selected
        if (cdpState[pickerId]) renderDatePicker(pickerId);
    }

    // Close datepicker when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.custom-datepicker') && !e.target.closest('[onclick*="toggleDatePicker"]') && !e.target.closest('[onclick*="nf-datepicker"]')) {
            document.querySelectorAll('.custom-datepicker').forEach(d => d.style.display = 'none');
        }
    });

    // ─── RENDER PANEL ──────────────────────────
    function renderCitasPanel() {
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        const total = appts.length;
        const atendidas = appts.filter(a => a.status === 'atendida').length;
        const noPresento = appts.filter(a => a.status === 'no-presento').length;
        const pendientes = appts.filter(a => a.status === 'pendiente').length;

        const ingresosTotal = appts.reduce((s, a) => s + parsePrecio(a.precio), 0);
        const ingresosAtendidas = appts.filter(a => a.status === 'atendida').reduce((s, a) => s + parsePrecio(a.precio), 0);
        const ingresosPendientes = appts.filter(a => a.status === 'pendiente').reduce((s, a) => s + parsePrecio(a.precio), 0);

        let filtered = [...appts];
        if (citasFilter !== 'todas') filtered = appts.filter(a => a.status === citasFilter);
        const ingresosFiltered = filtered.reduce((s, a) => s + parsePrecio(a.precio), 0);

        const grouped = {};
        filtered.forEach(a => {
            const key = a.date || 'Sin fecha';
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(a);
        });
        const sortedDates = Object.keys(grouped).sort();

        let cardsHtml = '';
        if (filtered.length === 0) {
            cardsHtml = `<div class="appt-empty">✨ No hay citas en esta categoría.</div>`;
        } else {
            sortedDates.forEach(date => {
                const label = date !== 'Sin fecha'
                    ? new Date(date + 'T12:00:00').toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
                    : 'Sin fecha asignada';
                const dayTotal = grouped[date].reduce((s, a) => s + parsePrecio(a.precio), 0);
                cardsHtml += `
                    <div class="appt-date-group">
                        <div class="appt-date-label" style="display:flex;justify-content:space-between;align-items:center;">
                            <span>${label}</span>
                            ${dayTotal > 0 ? `<span style="color:var(--gold);font-size:13px;font-family:var(--serif);">${formatPrecio(dayTotal)}</span>` : ''}
                        </div>`;
                grouped[date].forEach((a) => {
                    const globalIdx = a.id != null ? appts.findIndex(x => x.id === a.id) : appts.indexOf(a);
                    const statusLabels = { pendiente: '⏳ Pendiente', atendida: '✅ Atendida', 'no-presento': '❌ No se presentó' };
                    const srcClass = (a.source || 'web').toLowerCase();
                    cardsHtml += `
                        <div class="appt-card" id="card-${globalIdx}" style="flex-wrap:wrap;">
                            <div class="appt-time-badge">${a.timeLabel || '–'}</div>
                            <div class="appt-info" style="flex:1;min-width:180px;">
                                <div class="appt-client">
                                    ${a.name || 'Sin nombre'}
                                    <span class="appt-source-badge ${srcClass}">${sourceLabel(a.source)}</span>
                                </div>
                                <div class="appt-detail">${a.service || '–'} · ${a.specialist || '–'}</div>
                                <div class="appt-phone">📱 ${a.phone || '–'}${a.notes ? ` · 📝 ${a.notes}` : ''}</div>
                            </div>
                            <div class="appt-price-tag">${formatPrecio(a.precio)}</div>
                            <div class="appt-status-wrap">
                                <span class="appt-status ${a.status}">${statusLabels[a.status] || a.status}</span>
                            </div>
                            <div class="appt-actions">
                                <button class="appt-action-btn green" onclick="setCitaStatus(${globalIdx},'atendida')" title="Atendida">✅</button>
                                <button class="appt-action-btn red" onclick="setCitaStatus(${globalIdx},'no-presento')" title="No se presentó">❌</button>
                                <button class="appt-action-btn" onclick="setCitaStatus(${globalIdx},'pendiente')" title="Pendiente">⏳</button>
                                <button class="appt-action-btn" onclick="toggleEditCita(${globalIdx})" title="Editar">✏️</button>
                                <button class="appt-action-btn red" onclick="deleteCita(${globalIdx})" title="Eliminar">🗑</button>
                            </div>
                            <div class="appt-edit-row" id="edit-row-${globalIdx}" style="width:100%;">
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <label style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--gold);">Precio $</label>
                                    <input type="number" id="edit-precio-${globalIdx}" placeholder="0.00" value="${parsePrecio(a.precio) || ''}" style="width:90px;" min="0" step="0.01">
                                </div>
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <label style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--gold);">Canal</label>
                                    <select id="edit-source-${globalIdx}" style="width:120px;">
                                        <option value="web" ${(a.source||'web')==='web'?'selected':''}>Web</option>
                                        <option value="whatsapp" ${a.source==='whatsapp'?'selected':''}>WhatsApp</option>
                                        <option value="presencial" ${a.source==='presencial'?'selected':''}>Presencial</option>
                                        <option value="telefono" ${a.source==='telefono'?'selected':''}>Teléfono</option>
                                    </select>
                                </div>
                                <div style="display:flex;align-items:center;gap:6px;flex:1;">
                                    <label style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--gold);">Notas</label>
                                    <input type="text" id="edit-notes-${globalIdx}" placeholder="Notas adicionales" value="${a.notes || ''}" style="min-width:140px;flex:1;">
                                </div>
                                <button class="appt-save-btn" onclick="saveEditCita(${globalIdx})" style="padding:8px 18px;">Guardar</button>
                                <button class="appt-cancel-btn" onclick="toggleEditCita(${globalIdx})" style="padding:8px 14px;">Cancelar</button>
                            </div>
                        </div>
                    `;
                });
                cardsHtml += `</div>`;
            });
        }

        const serviceOptions = services.map(s => `<option value="${s.name}">${s.name} (${s.price})</option>`).join('');
        const specialistOptions = specialists.filter(s => s.id !== 4).map(s => `<option value="${s.name}">${s.name}</option>`).join('');

        const addFormHtml = showAddForm ? `
            <div class="add-appt-form" id="addApptForm">
                <h4>➕ Agregar cita manualmente</h4>
                <div class="appt-form-grid">
                    <div class="appt-form-field">
                        <label>Nombre clienta *</label>
                        <input type="text" id="nf-name" placeholder="Ej. Ana García">
                    </div>
                    <div class="appt-form-field">
                        <label>Teléfono</label>
                        <input type="tel" id="nf-phone" placeholder="Ej. 809-000-0000">
                    </div>
                    <div class="appt-form-field">
                        <label>Servicio *</label>
                        <select id="nf-service">
                            <option value="">Seleccionar servicio</option>
                            ${serviceOptions}
                            <option value="Otro">Otro / Personalizado</option>
                        </select>
                    </div>
                    <div class="appt-form-field">
                        <label>Servicio personalizado</label>
                        <input type="text" id="nf-service-custom" placeholder="Si eligió Otro, escribe aquí">
                    </div>
                    <div class="appt-form-field">
                        <label>Especialista</label>
                        <select id="nf-specialist">
                            <option value="">Sin asignar</option>
                            ${specialistOptions}
                        </select>
                    </div>
                    <div class="appt-form-field">
                        <label>Canal de reserva</label>
                        <select id="nf-source">
                            <option value="whatsapp">WhatsApp</option>
                            <option value="presencial">Presencial</option>
                            <option value="telefono">Teléfono</option>
                            <option value="web">Web</option>
                        </select>
                    </div>
                    <div class="appt-form-field" style="position:relative;">
                        <label>Fecha</label>
                        <div style="position:relative;">
                            <input type="text" id="nf-date-display" placeholder="DD/MM/AAAA" readonly
                                style="cursor:pointer;padding-right:36px;"
                                onclick="toggleDatePicker('nf-datepicker')">
                            <input type="hidden" id="nf-date">
                            <span onclick="toggleDatePicker('nf-datepicker')" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);cursor:pointer;color:var(--gold);font-size:15px;">📅</span>
                            <div id="nf-datepicker" class="custom-datepicker" style="display:none;"></div>
                        </div>
                    </div>
                    <div class="appt-form-field">
                        <label>Hora</label>
                        <input type="time" id="nf-time">
                    </div>
                    <div class="appt-form-field">
                        <label>Precio (DOP / USD) $</label>
                        <input type="number" id="nf-precio" placeholder="0.00" min="0" step="0.01">
                    </div>
                    <div class="appt-form-field">
                        <label>Estado</label>
                        <select id="nf-status">
                            <option value="pendiente">⏳ Pendiente</option>
                            <option value="atendida">✅ Atendida</option>
                            <option value="no-presento">❌ No se presentó</option>
                        </select>
                    </div>
                    <div class="appt-form-field" style="grid-column:1/-1;">
                        <label>Notas</label>
                        <textarea id="nf-notes" placeholder="Notas adicionales, preferencias, etc."></textarea>
                    </div>
                </div>
                <div class="appt-form-actions">
                    <button class="appt-save-btn" onclick="saveManualCita()">Guardar cita</button>
                    <button class="appt-cancel-btn" onclick="toggleAddForm()">Cancelar</button>
                </div>
            </div>
        ` : '';

        const citasTabContent = `
            <div class="appt-summary-bar">
                <div class="appt-summary-block"><span class="appt-summary-num gold">${total}</span><span class="appt-summary-lbl">Total citas</span></div>
                <div class="appt-summary-block"><span class="appt-summary-num" style="color:var(--gold)">${pendientes}</span><span class="appt-summary-lbl">Pendientes</span></div>
                <div class="appt-summary-block"><span class="appt-summary-num green">${atendidas}</span><span class="appt-summary-lbl">Atendidas</span></div>
                <div class="appt-summary-block"><span class="appt-summary-num red">${noPresento}</span><span class="appt-summary-lbl">No se presentaron</span></div>
            </div>
            <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Ingresos rápidos</div>
            <div class="ingresos-bar">
                <div class="ingresos-block"><span class="ingresos-num">${formatPrecio(ingresosAtendidas)}</span><span class="ingresos-lbl">Cobrado</span></div>
                <div class="ingresos-block"><span class="ingresos-num" style="color:#e8cc7a;">${formatPrecio(ingresosPendientes)}</span><span class="ingresos-lbl">Por cobrar</span></div>
                <div class="ingresos-block" style="background:rgba(201,168,76,0.07);"><span class="ingresos-num" style="font-size:26px;">${formatPrecio(ingresosTotal)}</span><span class="ingresos-lbl">Total registrado</span></div>
            </div>
            ${citasFilter !== 'todas' ? `<div style="text-align:right;font-size:11px;color:var(--muted);margin-bottom:20px;margin-top:-8px;">Subtotal vista: <strong style="color:var(--gold);">${formatPrecio(ingresosFiltered)}</strong></div>` : ''}
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
                <div class="appt-filters">
                    <button class="appt-filter-btn ${citasFilter==='todas'?'active':''}" onclick="setCitasFilter('todas')">Todas</button>
                    <button class="appt-filter-btn ${citasFilter==='pendiente'?'active':''}" onclick="setCitasFilter('pendiente')">Pendientes</button>
                    <button class="appt-filter-btn ${citasFilter==='atendida'?'active':''}" onclick="setCitasFilter('atendida')">Atendidas</button>
                    <button class="appt-filter-btn ${citasFilter==='no-presento'?'active':''}" onclick="setCitasFilter('no-presento')">No presentaron</button>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="export-btn" onclick="exportCSV()">Exportar CSV</button>
                    <button class="appt-filter-btn" onclick="if(confirm('¿Borrar TODAS las citas?')){ localStorage.removeItem('glamour_citas'); renderCitasPanel(); }" style="border-color:#c44;color:#c44;">Limpiar todo</button>
                </div>
            </div>
            <div style="margin-bottom:20px;">
                <button class="add-appt-toggle" onclick="toggleAddForm()">
                    ${showAddForm ? '✕ Cancelar' : '➕ Agregar cita (WhatsApp / Presencial)'}
                </button>
            </div>
            ${addFormHtml}
            ${cardsHtml}
        `;

        document.getElementById('citasPanelInner').innerHTML = `
            <div class="panel-tabs">
                <button class="panel-tab ${activeTab==='citas'?'active':''}" onclick="switchTab('citas')">Mis Citas</button>
                <button class="panel-tab ${activeTab==='registro'?'active':''}" onclick="switchTab('registro')">Registro de Ingresos</button>
                <button class="panel-tab ${activeTab==='transacciones'?'active':''}" onclick="switchTab('transacciones')">Registro Manual</button>
            </div>
            <div id="tab-citas" style="${activeTab==='citas'?'':'display:none'}">
                ${citasTabContent}
            </div>
            <div id="tab-registro" style="${activeTab==='registro'?'':'display:none'}">
                ${buildRegistroTab()}
            </div>
            <div id="tab-transacciones" style="${activeTab==='transacciones'?'':'display:none'}">
                ${buildTransaccionesTab()}
            </div>
        `;

        if (showAddForm) {
            setTimeout(() => {
                const el = document.getElementById('addApptForm');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }

    function switchTab(tab) {
        activeTab = tab;
        renderCitasPanel();
    }

    // ─── REGISTRO FINANCIERO ───────────────────
    function buildRegistroTab() {
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        const paid = appts.filter(a => a.status === 'atendida' && a.date);

        // Período navegable
        const now = new Date();
        let periodLabel = '';
        let periodAppts = [];
        let chartData = [];

        if (finPeriod === 'dia') {
            const target = new Date(now);
            target.setDate(now.getDate() + finWeekOffset); // reusing offset var as day offset
            const dayStr = target.toISOString().split('T')[0];
            periodLabel = target.toLocaleDateString('es-ES', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
            periodAppts = paid.filter(a => a.date === dayStr);
            // Chart: last 7 days
            chartData = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date(target);
                d.setDate(d.getDate() - i);
                const ds = d.toISOString().split('T')[0];
                const val = paid.filter(a => a.date === ds).reduce((s, a) => s + parsePrecio(a.precio), 0);
                chartData.push({ label: d.toLocaleDateString('es-ES', {weekday:'short'}), val, highlight: ds === dayStr });
            }

        } else if (finPeriod === 'semana') {
            const d = new Date(now);
            d.setDate(d.getDate() + finWeekOffset * 7);
            const day = d.getDay() === 0 ? 6 : d.getDay() - 1;
            const monday = new Date(d); monday.setDate(d.getDate() - day);
            const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
            periodLabel = `${monday.toLocaleDateString('es-ES',{day:'numeric',month:'short'})} – ${sunday.toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'})}`;
            periodAppts = paid.filter(a => a.date >= monday.toISOString().split('T')[0] && a.date <= sunday.toISOString().split('T')[0]);
            chartData = [];
            for (let i = 0; i < 7; i++) {
                const dd = new Date(monday); dd.setDate(monday.getDate() + i);
                const ds = dd.toISOString().split('T')[0];
                const val = paid.filter(a => a.date === ds).reduce((s, a) => s + parsePrecio(a.precio), 0);
                const todayStr = now.toISOString().split('T')[0];
                chartData.push({ label: dd.toLocaleDateString('es-ES',{weekday:'short'}), val, highlight: ds === todayStr });
            }

        } else if (finPeriod === 'mes') {
            const d = new Date(now.getFullYear(), now.getMonth() + finMonthOffset, 1);
            periodLabel = d.toLocaleDateString('es-ES', { month:'long', year:'numeric' });
            const y = d.getFullYear(), m = d.getMonth();
            const daysInMonth = new Date(y, m+1, 0).getDate();
            periodAppts = paid.filter(a => {
                if (!a.date) return false;
                const [ay, am] = a.date.split('-');
                return parseInt(ay) === y && parseInt(am) === m+1;
            });
            // Chart: weeks of the month
            chartData = [];
            for (let w = 0; w < 5; w++) {
                const start = w * 7 + 1;
                const end = Math.min(start + 6, daysInMonth);
                if (start > daysInMonth) break;
                const val = paid.filter(a => {
                    if (!a.date) return false;
                    const [ay, am, ad] = a.date.split('-').map(Number);
                    return ay === y && am === m+1 && ad >= start && ad <= end;
                }).reduce((s, a) => s + parsePrecio(a.precio), 0);
                chartData.push({ label: `S${w+1}`, val, highlight: false });
            }

        } else if (finPeriod === 'año') {
            const y = now.getFullYear() + finYearOffset;
            periodLabel = String(y);
            periodAppts = paid.filter(a => a.date && a.date.startsWith(y+'-'));
            const mNames = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
            chartData = mNames.map((lbl, mi) => {
                const val = paid.filter(a => {
                    if (!a.date) return false;
                    const [ay, am] = a.date.split('-').map(Number);
                    return ay === y && am === mi+1;
                }).reduce((s, a) => s + parsePrecio(a.precio), 0);
                return { label: lbl, val, highlight: mi === now.getMonth() && y === now.getFullYear() };
            });
        }

        const periodTotal = periodAppts.reduce((s, a) => s + parsePrecio(a.precio), 0);
        const periodCount = periodAppts.length;
        const avgTicket = periodCount > 0 ? periodTotal / periodCount : 0;

        // All-time stats
        const totalAllTime = paid.reduce((s, a) => s + parsePrecio(a.precio), 0);
        const todayStr2 = now.toISOString().split('T')[0];
        const todayTotal = paid.filter(a => a.date === todayStr2).reduce((s, a) => s + parsePrecio(a.precio), 0);

        // Chart rendering
        const maxVal = Math.max(...chartData.map(d => d.val), 1);
        const chartBars = chartData.map(d => `
            <div class="fin-bar-col">
                <div class="fin-bar-val">${d.val > 0 ? '$'+d.val.toFixed(0) : ''}</div>
                <div class="fin-bar ${d.highlight ? 'highlight' : ''}" style="height:${Math.max(4, (d.val/maxVal)*100)}px;" title="${formatPrecio(d.val)}"></div>
                <div class="fin-bar-lbl">${d.label}</div>
            </div>
        `).join('');

        // Breakdown table
        const byService = {};
        periodAppts.forEach(a => {
            const k = a.service || 'Sin servicio';
            if (!byService[k]) byService[k] = { count: 0, total: 0 };
            byService[k].count++;
            byService[k].total += parsePrecio(a.precio);
        });
        const tableRows = Object.entries(byService).sort((a,b) => b[1].total - a[1].total).map(([svc, d]) => `
            <tr>
                <td>${svc}</td>
                <td style="text-align:center;">${d.count}</td>
                <td style="text-align:right;color:var(--gold);">${formatPrecio(d.total)}</td>
                <td style="text-align:right;color:var(--muted);">${periodCount > 0 ? Math.round(d.count/periodCount*100) + '%' : '–'}</td>
            </tr>
        `).join('');

        // Canal breakdown
        const byCanal = {};
        periodAppts.forEach(a => {
            const k = sourceLabel(a.source);
            if (!byCanal[k]) byCanal[k] = { count: 0, total: 0 };
            byCanal[k].count++;
            byCanal[k].total += parsePrecio(a.precio);
        });
        const canalRows = Object.entries(byCanal).sort((a,b) => b[1].total - a[1].total).map(([c, d]) => `
            <tr>
                <td>${c}</td>
                <td style="text-align:center;">${d.count}</td>
                <td style="text-align:right;color:var(--gold);">${formatPrecio(d.total)}</td>
            </tr>
        `).join('');

        // Navigation buttons based on period
        const prevFn = finPeriod==='dia' ? "finNav(-1)" : finPeriod==='semana' ? "finNav(-1)" : finPeriod==='mes' ? "finNavM(-1)" : "finNavY(-1)";
        const nextFn = finPeriod==='dia' ? "finNav(1)" : finPeriod==='semana' ? "finNav(1)" : finPeriod==='mes' ? "finNavM(1)" : "finNavY(1)";
        const canGoNext = (finPeriod==='dia' && finWeekOffset < 0) || (finPeriod==='semana' && finWeekOffset < 0) || (finPeriod==='mes' && finMonthOffset < 0) || (finPeriod==='año' && finYearOffset < 0);

        return `
            <!-- Totales globales -->
            <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Resumen Global</div>
            <div class="fin-cards-row">
                <div class="fin-card">
                    <span class="fin-card-num">${formatPrecio(todayTotal)}</span>
                    <span class="fin-card-lbl">Hoy</span>
                </div>
                <div class="fin-card">
                    <span class="fin-card-num">${formatPrecio(getWeekTotal(paid, now))}</span>
                    <span class="fin-card-lbl">Esta semana</span>
                </div>
                <div class="fin-card">
                    <span class="fin-card-num">${formatPrecio(getMonthTotal(paid, now))}</span>
                    <span class="fin-card-lbl">Este mes</span>
                </div>
                <div class="fin-card" style="background:rgba(201,168,76,0.07);">
                    <span class="fin-card-num" style="font-size:22px;">${formatPrecio(totalAllTime)}</span>
                    <span class="fin-card-lbl">Total histórico</span>
                    <span class="fin-card-sub">${paid.length} citas cobradas</span>
                </div>
            </div>

            <!-- Período específico -->
            <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:14px;margin-top:8px;">Análisis por período</div>
            <div class="fin-period-tabs">
                <button class="fin-period-btn ${finPeriod==='dia'?'active':''}" onclick="setFinPeriod('dia')">Por día</button>
                <button class="fin-period-btn ${finPeriod==='semana'?'active':''}" onclick="setFinPeriod('semana')">Por semana</button>
                <button class="fin-period-btn ${finPeriod==='mes'?'active':''}" onclick="setFinPeriod('mes')">Por mes</button>
                <button class="fin-period-btn ${finPeriod==='año'?'active':''}" onclick="setFinPeriod('año')">Por año</button>
            </div>

            <div class="fin-nav-row">
                <button class="fin-nav-btn" onclick="${prevFn}">‹</button>
                <span class="fin-nav-label">${periodLabel}</span>
                ${canGoNext ? `<button class="fin-nav-btn" onclick="${nextFn}">›</button>` : '<span style="width:32px;"></span>'}
            </div>

            <!-- KPIs del período -->
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--border);border:1px solid var(--border);margin-bottom:24px;">
                <div style="background:var(--bg2);padding:18px;text-align:center;">
                    <span style="font-family:var(--serif);font-size:24px;color:var(--gold);display:block;">${formatPrecio(periodTotal)}</span>
                    <span style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);">Ingreso del período</span>
                </div>
                <div style="background:var(--bg2);padding:18px;text-align:center;">
                    <span style="font-family:var(--serif);font-size:24px;color:#5cb85c;display:block;">${periodCount}</span>
                    <span style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);">Citas atendidas</span>
                </div>
                <div style="background:var(--bg2);padding:18px;text-align:center;">
                    <span style="font-family:var(--serif);font-size:24px;color:var(--gold);display:block;">${formatPrecio(avgTicket)}</span>
                    <span style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);">Ticket promedio</span>
                </div>
            </div>

            <!-- Gráfica de barras -->
            ${chartData.length > 0 ? `
            <div style="background:var(--bg2);border:1px solid var(--border);padding:20px;margin-bottom:24px;">
                <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:var(--muted);margin-bottom:16px;">Distribución de ingresos</div>
                <div class="fin-chart-bar">${chartBars}</div>
            </div>` : ''}

            <!-- Tabla por servicio -->
            ${tableRows ? `
            <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Ingresos por servicio</div>
            <div class="fin-table-wrap" style="margin-bottom:24px;">
                <table class="fin-table">
                    <thead><tr><th>Servicio</th><th style="text-align:center;">Citas</th><th style="text-align:right;">Total</th><th style="text-align:right;">% citas</th></tr></thead>
                    <tbody>${tableRows}</tbody>
                    <tfoot><tr class="fin-total-row"><td><strong>Total</strong></td><td style="text-align:center;"><strong>${periodCount}</strong></td><td style="text-align:right;"><strong>${formatPrecio(periodTotal)}</strong></td><td></td></tr></tfoot>
                </table>
            </div>` : `<div class="fin-empty">No hay citas atendidas en este período.</div>`}

            <!-- Tabla por canal -->
            ${canalRows ? `
            <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Ingresos por canal</div>
            <div class="fin-table-wrap" style="margin-bottom:24px;">
                <table class="fin-table">
                    <thead><tr><th>Canal</th><th style="text-align:center;">Citas</th><th style="text-align:right;">Total</th></tr></thead>
                    <tbody>${canalRows}</tbody>
                </table>
            </div>` : ''}

            <button class="export-btn" onclick="exportCSV()" style="margin-top:8px;">Exportar todas las citas CSV</button>
        `;
    }

    // ─── REGISTRO MANUAL DE TRANSACCIONES ─────
    let regFilter = 'todas';

    function buildTransaccionesTab() {
        const entries = JSON.parse(localStorage.getItem('glamour_transacciones') || '[]');

        // Filtrar
        let filtered = [...entries];
        if (regFilter === 'ingreso') filtered = entries.filter(e => e.tipo === 'ingreso');
        else if (regFilter === 'gasto') filtered = entries.filter(e => e.tipo === 'gasto');

        // Totales
        const totalIngresos = entries.filter(e => e.tipo === 'ingreso').reduce((s, e) => s + e.monto, 0);
        const totalGastos   = entries.filter(e => e.tipo === 'gasto').reduce((s, e) => s + e.monto, 0);
        const balance       = totalIngresos - totalGastos;

        // Ordenar: más recientes primero
        const sorted = [...filtered].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || b.id - a.id);

        // Agrupar por fecha
        const grouped = {};
        sorted.forEach(e => {
            const k = e.fecha || 'Sin fecha';
            if (!grouped[k]) grouped[k] = [];
            grouped[k].push(e);
        });

        let listHtml = '';
        if (sorted.length === 0) {
            listHtml = `<div class="reg-empty">No hay entradas registradas aún. Agrega tu primera transacción arriba.</div>`;
        } else {
            Object.keys(grouped).sort((a,b) => b.localeCompare(a)).forEach(fecha => {
                const label = fecha !== 'Sin fecha'
                    ? new Date(fecha + 'T12:00:00').toLocaleDateString('es-ES', { weekday:'long', day:'numeric', month:'long', year:'numeric' })
                    : 'Sin fecha';
                const dayIngresos = grouped[fecha].filter(e => e.tipo === 'ingreso').reduce((s,e) => s+e.monto,0);
                const dayGastos   = grouped[fecha].filter(e => e.tipo === 'gasto').reduce((s,e) => s+e.monto,0);
                const dayBal = dayIngresos - dayGastos;
                listHtml += `
                    <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--gold);margin-bottom:8px;margin-top:20px;padding-bottom:8px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
                        <span>${label}</span>
                        <span style="font-family:var(--serif);font-size:14px;color:${dayBal>=0?'#5cb85c':'#c44'};">${dayBal>=0?'+':''}$${Math.abs(dayBal).toFixed(2)}</span>
                    </div>`;
                grouped[fecha].forEach(e => {
                    const globalIdx = entries.indexOf(e);
                    listHtml += `
                        <div class="reg-entry">
                            <div class="reg-entry-date">${e.fecha ? e.fecha.split('-').reverse().join('/') : '–'}</div>
                            <div class="reg-entry-name">
                                <div style="font-size:14px;color:#fff;">${e.nombre || '–'}</div>
                                ${e.descripcion ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">${e.descripcion}</div>` : ''}
                            </div>
                            <span class="reg-entry-cat ${e.tipo}">${e.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'}</span>
                            <div class="reg-entry-monto ${e.tipo}">${e.tipo==='gasto'?'-':'+'} $${e.monto.toFixed(2)}</div>
                            <button class="reg-del-btn" onclick="deleteTransaccion(${globalIdx})" title="Eliminar">✕</button>
                        </div>`;
                });
            });
        }

        const today = new Date().toISOString().split('T')[0];
        const [ty, tm, td] = today.split('-');
        const todayDisplay = `${td}/${tm}/${ty}`;

        return `
            <!-- Balance rápido -->
            <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Balance general</div>
            <div class="reg-balance-bar">
                <div class="reg-balance-block">
                    <span class="reg-balance-num" style="color:#5cb85c;">$${totalIngresos.toFixed(2)}</span>
                    <span class="reg-balance-lbl">Total ingresos</span>
                </div>
                <div class="reg-balance-block">
                    <span class="reg-balance-num" style="color:#c44;">$${totalGastos.toFixed(2)}</span>
                    <span class="reg-balance-lbl">Total gastos</span>
                </div>
                <div class="reg-balance-block" style="background:rgba(201,168,76,0.06);">
                    <span class="reg-balance-num" style="color:${balance>=0?'var(--gold)':'#c44'};">$${Math.abs(balance).toFixed(2)}</span>
                    <span class="reg-balance-lbl">${balance >= 0 ? 'Balance positivo' : 'Balance negativo'}</span>
                </div>
            </div>

            <!-- Formulario de entrada -->
            <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Nueva transacción</div>
            <div class="reg-form-wrap">
                <div class="reg-form-grid">
                    <div class="reg-field">
                        <label>Nombre / concepto *</label>
                        <input type="text" id="reg-nombre" placeholder="Ej. Venta manicura, Compra insumos...">
                    </div>
                    <div class="reg-field">
                        <label>Descripción (opcional)</label>
                        <input type="text" id="reg-desc" placeholder="Detalle adicional...">
                    </div>
                    <div class="reg-field">
                        <label>Tipo</label>
                        <select id="reg-tipo">
                            <option value="ingreso">Ingreso</option>
                            <option value="gasto">Gasto</option>
                        </select>
                    </div>
                    <div class="reg-field">
                        <label>Monto $</label>
                        <input type="number" id="reg-monto" placeholder="0.00" min="0" step="0.01">
                    </div>
                    <div class="reg-field" style="position:relative;">
                        <label>Fecha</label>
                        <input type="text" id="reg-fecha-display" placeholder="DD/MM/AAAA" readonly
                            style="cursor:pointer;padding-right:36px;"
                            value="${todayDisplay}"
                            onclick="toggleDatePicker('reg-datepicker')">
                        <input type="hidden" id="reg-fecha" value="${today}">
                        <span onclick="toggleDatePicker('reg-datepicker')" style="position:absolute;right:10px;bottom:10px;cursor:pointer;color:var(--gold);font-size:15px;">📅</span>
                        <div id="reg-datepicker" class="custom-datepicker" style="display:none;"></div>
                    </div>
                </div>
                <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                    <button class="appt-save-btn" onclick="saveTransaccion()" style="padding:10px 28px;">Agregar</button>
                    <button class="appt-cancel-btn" onclick="clearRegForm()" style="padding:10px 20px;">Limpiar</button>
                    <button class="export-btn" onclick="exportTransaccionesCSV()" style="margin-left:auto;">Exportar CSV</button>
                </div>
            </div>

            <!-- Filtros y lista -->
            <div style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;">Historial de transacciones (${entries.length})</div>
            <div class="reg-filter-row">
                <button class="appt-filter-btn ${regFilter==='todas'?'active':''}" onclick="setRegFilter('todas')">Todas</button>
                <button class="appt-filter-btn ${regFilter==='ingreso'?'active':''}" onclick="setRegFilter('ingreso')">Solo ingresos</button>
                <button class="appt-filter-btn ${regFilter==='gasto'?'active':''}" onclick="setRegFilter('gasto')">Solo gastos</button>
                ${entries.length > 0 ? `<button class="appt-filter-btn" onclick="if(confirm('¿Borrar TODAS las transacciones?')){ localStorage.removeItem('glamour_transacciones'); renderCitasPanel(); }" style="border-color:#c44;color:#c44;margin-left:auto;">Limpiar todo</button>` : ''}
            </div>
            <div class="reg-list-wrap">
                ${listHtml}
            </div>
        `;
    }

    function saveTransaccion() {
        const nombre = (document.getElementById('reg-nombre').value || '').trim();
        if (!nombre) { alert('El nombre / concepto es obligatorio.'); document.getElementById('reg-nombre').focus(); return; }
        const monto = parseFloat(document.getElementById('reg-monto').value) || 0;
        if (monto <= 0) { alert('Ingresa un monto mayor a 0.'); document.getElementById('reg-monto').focus(); return; }
        const entry = {
            id: Date.now(),
            nombre,
            descripcion: (document.getElementById('reg-desc').value || '').trim(),
            tipo: document.getElementById('reg-tipo').value || 'ingreso',
            monto,
            fecha: document.getElementById('reg-fecha').value || new Date().toISOString().split('T')[0],
        };
        const entries = JSON.parse(localStorage.getItem('glamour_transacciones') || '[]');
        entries.push(entry);
        localStorage.setItem('glamour_transacciones', JSON.stringify(entries));
        renderCitasPanel();
        showToast('Transacción registrada');
    }

    function clearRegForm() {
        ['reg-nombre','reg-desc','reg-monto'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const tipo = document.getElementById('reg-tipo');
        if (tipo) tipo.value = 'ingreso';
        const today = new Date().toISOString().split('T')[0];
        const fecha = document.getElementById('reg-fecha');
        if (fecha) fecha.value = today;
        const fechaDisplay = document.getElementById('reg-fecha-display');
        if (fechaDisplay) {
            const [y,m,d] = today.split('-');
            fechaDisplay.value = `${d}/${m}/${y}`;
        }
    }

    function deleteTransaccion(idx) {
        if (!confirm('¿Eliminar esta transacción?')) return;
        const entries = JSON.parse(localStorage.getItem('glamour_transacciones') || '[]');
        entries.splice(idx, 1);
        localStorage.setItem('glamour_transacciones', JSON.stringify(entries));
        renderCitasPanel();
    }

    function setRegFilter(f) {
        regFilter = f;
        renderCitasPanel();
    }

    function exportTransaccionesCSV() {
        const entries = JSON.parse(localStorage.getItem('glamour_transacciones') || '[]');
        if (entries.length === 0) { alert('No hay transacciones para exportar.'); return; }
        const headers = ['Fecha','Nombre / Concepto','Descripción','Tipo','Monto'];
        const rows = entries.map(e => [
            e.fecha || '', e.nombre || '', e.descripcion || '',
            e.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
            e.monto.toFixed(2)
        ].map(v => `"${String(v).replace(/"/g,'""')}"`).join(','));
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `glamour-registro-${new Date().toISOString().slice(0,10)}.csv`;
        a.click(); URL.revokeObjectURL(url);
        showToast('CSV exportado');
    }

    function getWeekTotal(paid, now) {
        const day = now.getDay() === 0 ? 6 : now.getDay() - 1;
        const monday = new Date(now); monday.setDate(now.getDate() - day);
        const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
        const m = monday.toISOString().split('T')[0];
        const s = sunday.toISOString().split('T')[0];
        return paid.filter(a => a.date >= m && a.date <= s).reduce((acc, a) => acc + parsePrecio(a.precio), 0);
    }
    function getMonthTotal(paid, now) {
        const y = now.getFullYear(), m = now.getMonth() + 1;
        return paid.filter(a => a.date && a.date.startsWith(`${y}-${String(m).padStart(2,'0')}`)).reduce((acc, a) => acc + parsePrecio(a.precio), 0);
    }

    function setFinPeriod(p) {
        finPeriod = p;
        finWeekOffset = 0; finMonthOffset = 0; finYearOffset = 0;
        renderCitasPanel();
    }
    function finNav(dir) { finWeekOffset += dir; renderCitasPanel(); }
    function finNavM(dir) { finMonthOffset += dir; renderCitasPanel(); }
    function finNavY(dir) { finYearOffset += dir; renderCitasPanel(); }

    function toggleAddForm() {
        showAddForm = !showAddForm;
        renderCitasPanel();
        if (showAddForm) {
            setTimeout(() => {
                const el = document.getElementById('addApptForm');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }

    function saveManualCita() {
        const name = (document.getElementById('nf-name').value || '').trim();
        if (!name) { alert('El nombre de la clienta es obligatorio.'); return; }
        const svcRaw = document.getElementById('nf-service').value;
        const svcCustom = (document.getElementById('nf-service-custom').value || '').trim();
        const service = svcRaw === 'Otro' && svcCustom ? svcCustom : (svcRaw || svcCustom || '');
        const dateVal = document.getElementById('nf-date').value;
        const timeVal = document.getElementById('nf-time').value;
        let timeLabel = '–';
        if (timeVal) {
            const [h, m] = timeVal.split(':');
            const hour = parseInt(h);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const h12 = hour % 12 || 12;
            timeLabel = `${h12}:${m} ${ampm}`;
        }
        const newCita = {
            id: Date.now(),
            name,
            phone: document.getElementById('nf-phone').value || '',
            service,
            specialist: document.getElementById('nf-specialist').value || 'Sin asignar',
            source: document.getElementById('nf-source').value || 'whatsapp',
            date: dateVal || '',
            timeLabel,
            precio: parsePrecio(document.getElementById('nf-precio').value),
            status: document.getElementById('nf-status').value || 'pendiente',
            notes: (document.getElementById('nf-notes').value || '').trim(),
            createdAt: new Date().toISOString(),
            manual: true
        };
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        appts.push(newCita);
        localStorage.setItem('glamour_citas', JSON.stringify(appts));
        showAddForm = false;
        renderCitasPanel();
        showToast('✅ Cita agregada correctamente');
    }

    function toggleEditCita(idx) {
        const row = document.getElementById(`edit-row-${idx}`);
        if (row) row.classList.toggle('open');
    }

    function saveEditCita(idx) {
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        if (!appts[idx]) return;
        appts[idx].precio = parsePrecio(document.getElementById(`edit-precio-${idx}`).value);
        appts[idx].source = document.getElementById(`edit-source-${idx}`).value;
        appts[idx].notes = document.getElementById(`edit-notes-${idx}`).value;
        localStorage.setItem('glamour_citas', JSON.stringify(appts));
        renderCitasPanel();
        showToast('✅ Cita actualizada');
    }

    function setCitaStatus(idx, status) {
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        if (!appts[idx]) return;

        if (status === 'atendida') {
            const a = appts[idx];
            const precioActual = parsePrecio(a.precio);
            if (precioActual > 0) {
                // Ya tiene precio, marcar directamente
                appts[idx].status = 'atendida';
                localStorage.setItem('glamour_citas', JSON.stringify(appts));
                renderCitasPanel();
                showToast('Cita marcada como atendida');
                return;
            }
            showPriceModal(idx, a, '');
            return;
        }

        if (status === 'no-presento') {
            appts[idx].status = status;
            appts[idx].precio = 0;
            localStorage.setItem('glamour_citas', JSON.stringify(appts));
            renderCitasPanel();
            return;
        }

        appts[idx].status = status;
        localStorage.setItem('glamour_citas', JSON.stringify(appts));
        renderCitasPanel();
    }

    function showPriceModal(idx, cita, precioSugerido) {
        // Crear modal overlay
        let modal = document.getElementById('priceModal');
        if (modal) modal.remove();

        modal = document.createElement('div');
        modal.id = 'priceModal';
        modal.style.cssText = `
            position:fixed;inset:0;z-index:9999;
            background:rgba(0,0,0,0.85);
            display:flex;align-items:center;justify-content:center;
            padding:20px;
        `;
        modal.innerHTML = `
            <div style="background:var(--bg2);border:1px solid var(--border);border-top:2px solid var(--gold);
                        padding:36px 32px;max-width:400px;width:100%;text-align:center;">
                <div style="font-family:var(--serif);font-size:22px;color:#fff;font-weight:300;margin-bottom:6px;">
                    Marcar como atendida
                </div>
                <div style="font-size:12px;color:var(--muted);margin-bottom:24px;">
                    ${cita.name || 'Cliente'} · ${cita.service || '–'}
                </div>
                <div style="text-align:left;margin-bottom:20px;">
                    <label style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--gold);display:block;margin-bottom:8px;">
                        ¿Cuánto pagó por el servicio? $
                    </label>
                    <input
                        id="priceModalInput"
                        type="text"
                        inputmode="decimal"
                        placeholder="0.00"
                        value="${precioSugerido || ''}"
                        style="width:100%;background:var(--bg3);border:1px solid var(--gold);color:var(--text);padding:12px 16px;font-family:var(--sans);font-size:20px;outline:none;text-align:center;"
                        onkeydown="if(event.key==='Enter') confirmAtendida(${idx})"
                        autofocus
                    >
                    <div style="font-size:11px;color:var(--muted);margin-top:6px;">
                        Deja en 0 si no aplica monto aún.
                    </div>
                </div>
                <div style="display:flex;gap:10px;">
                    <button onclick="confirmAtendida(${idx})"
                        style="flex:1;background:var(--gold);color:#000;border:none;
                               padding:12px;font-family:var(--sans);font-size:10px;
                               letter-spacing:2px;text-transform:uppercase;
                               cursor:pointer;font-weight:500;">
                        Confirmar
                    </button>
                    <button onclick="document.getElementById('priceModal').remove()"
                        style="background:none;border:1px solid var(--border);color:var(--muted);
                               padding:12px 20px;font-family:var(--sans);font-size:10px;
                               letter-spacing:2px;text-transform:uppercase;cursor:pointer;">
                        Cancelar
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        setTimeout(() => document.getElementById('priceModalInput')?.focus(), 50);
    }

    function confirmAtendida(idx) {
        const modal = document.getElementById('priceModal');
        const input = document.getElementById('priceModalInput');
        const monto = parseFloat(input?.value) || 0;

        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        if (!appts[idx]) { if (modal) modal.remove(); return; }

        const cita = appts[idx];
        appts[idx].status = 'atendida';
        if (monto > 0) appts[idx].precio = monto;
        localStorage.setItem('glamour_citas', JSON.stringify(appts));

        if (monto > 0) {
            showToast('Cita atendida · $' + monto.toFixed(2) + ' registrado');
        } else {
            showToast('Cita marcada como atendida');
        }

        if (modal) modal.remove();
        renderCitasPanel();
    }

    function deleteCita(idx) {
        if (!confirm('¿Eliminar esta cita?')) return;
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        appts.splice(idx, 1);
        localStorage.setItem('glamour_citas', JSON.stringify(appts));
        renderCitasPanel();
    }

    function setCitasFilter(f) {
        citasFilter = f;
        renderCitasPanel();
    }

    function exportCSV() {
        const appts = JSON.parse(localStorage.getItem('glamour_citas') || '[]');
        if (appts.length === 0) { alert('No hay citas para exportar.'); return; }
        const headers = ['Nombre','Teléfono','Servicio','Especialista','Canal','Fecha','Hora','Precio','Estado','Notas'];
        const rows = appts.map(a => [
            a.name || '', a.phone || '', a.service || '', a.specialist || '',
            sourceLabel(a.source), a.date || '', a.timeLabel || '',
            parsePrecio(a.precio).toFixed(2), a.status || '', a.notes || ''
        ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `glamour-citas-${new Date().toISOString().slice(0,10)}.csv`;
        a.click(); URL.revokeObjectURL(url);
        showToast('📥 CSV exportado');
    }