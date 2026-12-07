document.addEventListener('DOMContentLoaded', () => {
    // --- NAVEGACIÓN Y MENÚ MÓVIL ---
    const navBtns = document.querySelectorAll('.nav-btn');
    const secciones = document.querySelectorAll('.seccion');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            secciones.forEach(s => s.classList.remove('active'));

            btn.classList.add('active');
            const target = btn.getAttribute('data-target');
            document.getElementById(target).classList.add('active');
            navLinks.classList.remove('open');
        });
    });

    // --- BASE DE DATOS DE TRÁMITES (Nivel 2 y Nivel 3) ---
    const tramitesData = [
        {
            id: 1,
            nombre: 'Renovación de DNI Electrónico',
            costo: 41.00,
            duracion: '20 min',
            requisitos: [
                'Documento Nacional de Identidad (DNI) anterior o denuncia policial por pérdida.',
                'Comprobante de pago por derecho de trámite (S/ 41.00).',
                'Recibo de agua o luz (solo si desea actualizar domicilio).'
            ]
        },
        {
            id: 2,
            nombre: 'Duplicado de Licencia de Conducir',
            costo: 24.50,
            duracion: '15 min',
            requisitos: [
                'DNI vigente y sin multas electorales pendientes.',
                'Declaración jurada de pérdida o robo de licencia.',
                'Constancia de pago por tasa administrativa (S/ 24.50).'
            ]
        },
        {
            id: 3,
            nombre: 'Certificado de Antecedentes Policiales',
            costo: 17.00,
            duracion: '10 min',
            requisitos: [
                'DNI original vigente.',
                'Comprobante de pago del Banco de la Nación o Pagalo.pe (S/ 17.00).',
                'No registrar requisitorias vigentes.'
            ]
        },
        {
            id: 4,
            nombre: 'Partida de Nacimiento Certificada',
            costo: 12.00,
            duracion: '10 min',
            requisitos: [
                'DNI del solicitante.',
                'Datos exactos de fecha y lugar de inscripción.',
                'Recibo de pago por emisión de copia certificada (S/ 12.00).'
            ]
        }
    ];

    // --- PARTE 1: CONSULTAS Y TRÁMITES ---
    const listaTramites = document.getElementById('listaTramites');
    const detalleRequisitos = document.getElementById('detalleRequisitos');
    const buscarTramite = document.getElementById('buscarTramite');
    const tramiteReservaSelect = document.getElementById('tramiteReserva');
    const tramitePagoSelect = document.getElementById('tramitePago');

    function cargarSelectsTramites() {
        tramitesData.forEach(t => {
            const optRes = document.createElement('option');
            optRes.value = t.nombre;
            optRes.textContent = t.nombre;
            tramiteReservaSelect.appendChild(optRes);

            const optPag = document.createElement('option');
            optPag.value = t.id;
            optPag.textContent = `${t.nombre} - S/ ${t.costo.toFixed(2)}`;
            tramitePagoSelect.appendChild(optPag);
        });
    }

    function renderizarTramites(filtro = '') {
        listaTramites.innerHTML = '';
        const filtrados = tramitesData.filter(t => 
            t.nombre.toLowerCase().includes(filtro.toLowerCase())
        );

        filtrados.forEach(tramite => {
            const div = document.createElement('div');
            div.className = 'tramite-item';
            div.innerHTML = `
                <div>
                    <strong>${tramite.nombre}</strong><br>
                    <small>Tiempo aprox: ${tramite.duracion}</small>
                </div>
                <span>S/ ${tramite.costo.toFixed(2)} ➔</span>
            `;
            div.addEventListener('click', () => {
                document.querySelectorAll('.tramite-item').forEach(el => el.classList.remove('selected'));
                div.classList.add('selected');
                mostrarRequisitos(tramite);
            });
            listaTramites.appendChild(div);
        });
    }

    function mostrarRequisitos(tramite) {
        const listaHtml = tramite.requisitos.map(r => `<li>${r}</li>`).join('');
        detalleRequisitos.innerHTML = `
            <h4>${tramite.nombre}</h4>
            <div class="req-meta">
                <span><strong>Costo:</strong> S/ ${tramite.costo.toFixed(2)}</span>
                <span><strong>Atención:</strong> ${tramite.duracion}</span>
            </div>
            <strong>Requisitos obligatorios:</strong>
            <ul>${listaHtml}</ul>
            <button class="btn-primario" onclick="irAReservar('${tramite.nombre}')">Reservar Cita para este Trámite</button>
        `;
    }

    window.irAReservar = (nombreTramite) => {
        tramiteReservaSelect.value = nombreTramite;
        document.querySelector('[data-target="reservas"]').click();
    };

    buscarTramite.addEventListener('input', (e) => {
        renderizarTramites(e.target.value);
    });

    // --- PARTE 2: RESERVAS ---
    const formReserva = document.getElementById('formReserva');
    const mensajeExitoReserva = document.getElementById('mensajeExitoReserva');
    const resumenReservaTexto = document.getElementById('resumenReservaTexto');
    const btnNuevaReserva = document.getElementById('btnNuevaReserva');
    const listaReservasUsuario = document.getElementById('listaReservasUsuario');

    const reservasGuardadas = [];

    // Fecha mínima hoy
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('fechaReserva').setAttribute('min', hoy);

    formReserva.addEventListener('submit', (e) => {
        e.preventDefault();
        const dni = document.getElementById('dniReserva').value.trim();
        const tramite = tramiteReservaSelect.value;
        const fecha = document.getElementById('fechaReserva').value;
        const hora = document.getElementById('horaReserva').value;
        const codigoCita = 'TG-' + Math.floor(1000 + Math.random() * 9000);

        reservasGuardadas.unshift({ codigoCita, dni, tramite, fecha, hora });

        resumenReservaTexto.innerHTML = `
            Código de cita: <strong>${codigoCita}</strong><br>
            Trámite: <strong>${tramite}</strong><br>
            Fecha y Hora: <strong>${fecha} a las ${hora}</strong>
        `;

        formReserva.classList.add('oculto');
        mensajeExitoReserva.classList.remove('oculto');
        renderizarReservas();
    });

    btnNuevaReserva.addEventListener('click', () => {
        formReserva.reset();
        mensajeExitoReserva.classList.add('oculto');
        formReserva.classList.remove('oculto');
    });

    function renderizarReservas() {
        if (reservasGuardadas.length === 0) {
            listaReservasUsuario.innerHTML = '<p class="placeholder-text">No tienes reservas activas.</p>';
            return;
        }
        listaReservasUsuario.innerHTML = reservasGuardadas.map(r => `
            <div class="item-historial">
                <strong>${r.codigoCita} - ${r.tramite}</strong><br>
                <span>📅 ${r.fecha} | ⏰ ${r.hora} | DNI: ${r.dni}</span>
            </div>
        `).join('');
    }

    // --- PARTE 3: NOTIFICACIONES / COLA EN TIEMPO REAL ---
    let turnoActualNum = 44;
    const miTurnoNum = 48;
    const ticketActualEl = document.getElementById('ticketActual');
    const personasDelanteEl = document.getElementById('personasDelante');
    const horaEstimadaEl = document.getElementById('horaEstimadaVentanilla');
    const estadoPosicionTexto = document.getElementById('estadoPosicionTexto');
    const barraProgresoCola = document.getElementById('barraProgresoCola');
    const colaVisual = document.getElementById('colaVisual');
    const btnAvanzarTurno = document.getElementById('btnAvanzarTurno');

    function actualizarColaTiempoReal() {
        const restantes = Math.max(0, miTurnoNum - turnoActualNum);
        ticketActualEl.textContent = `A-0${turnoActualNum}`;
        personasDelanteEl.textContent = restantes;

        // Calcular hora estimada (5 min por turno)
        const ahora = new Date();
        ahora.setMinutes(ahora.getMinutes() + (restantes * 5));
        horaEstimadaEl.textContent = ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Barra de progreso
        const porcentaje = Math.min(100, Math.max(20, 100 - (restantes * 15)));
        barraProgresoCola.style.width = `${porcentaje}%`;

        if (restantes === 0) {
            estadoPosicionTexto.textContent = '¡ES TU TURNO! Acércate a Ventanilla 03';
            estadoPosicionTexto.style.color = '#15803d';
        } else {
            estadoPosicionTexto.textContent = `Faltan ${restantes} turno(s) para tu atención`;
            estadoPosicionTexto.style.color = '';
        }

        // Renderizar fichas visuales de la cola
        colaVisual.innerHTML = '';
        for (let i = turnoActualNum; i <= miTurnoNum + 1; i++) {
            const ficha = document.createElement('div');
            ficha.className = 'ficha-cola';
            let etiqueta = 'En espera';

            if (i === turnoActualNum) {
                ficha.classList.add('en-ventanilla');
                etiqueta = 'En Ventanilla';
            }
            if (i === miTurnoNum) {
                ficha.classList.add('es-usuario');
                etiqueta = 'TÚ';
            }

            ficha.innerHTML = `<strong>A-0${i}</strong><br><small>${etiqueta}</small>`;
            colaVisual.appendChild(ficha);
        }
    }

    btnAvanzarTurno.addEventListener('click', () => {
        if (turnoActualNum < miTurnoNum) {
            turnoActualNum++;
        } else {
            turnoActualNum = 44; // Reiniciar simulación
        }
        actualizarColaTiempoReal();
    });

    // --- PARTE 4: PAGOS (YAPE / TARJETA) ---
    const montoPagarEl = document.getElementById('montoPagar');
    const radiosMetodo = document.querySelectorAll('input[name="metodoPago"]');
    const camposYape = document.getElementById('camposYape');
    const camposTarjeta = document.getElementById('camposTarjeta');
    const opcionYape = document.getElementById('opcionYape');
    const opcionTarjeta = document.getElementById('opcionTarjeta');
    const formPago = document.getElementById('formPago');
    const historialPagos = document.getElementById('historialPagos');

    const pagosRealizados = [];

    tramitePagoSelect.addEventListener('change', () => {
        const tramite = tramitesData.find(t => t.id == tramitePagoSelect.value);
        montoPagarEl.textContent = tramite ? `S/ ${tramite.costo.toFixed(2)}` : 'S/ 0.00';
    });

    radiosMetodo.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'Yape') {
                camposYape.classList.remove('oculto');
                camposTarjeta.classList.add('oculto');
                opcionYape.classList.add('active');
                opcionTarjeta.classList.remove('active');
            } else {
                camposTarjeta.classList.remove('oculto');
                camposYape.classList.add('oculto');
                opcionTarjeta.classList.add('active');
                opcionYape.classList.remove('active');
            }
        });
    });

    formPago.addEventListener('submit', (e) => {
        e.preventDefault();
        const tramite = tramitesData.find(t => t.id == tramitePagoSelect.value);
        if (!tramite) return;

        const metodo = document.querySelector('input[name="metodoPago"]:checked').value;
        const operacion = 'OP-' + Math.floor(100000 + Math.random() * 900000);
        const hora = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        pagosRealizados.unshift({
            operacion,
            tramite: tramite.nombre,
            monto: tramite.costo.toFixed(2),
            metodo,
            hora
        });

        historialPagos.innerHTML = pagosRealizados.map(p => `
            <div class="item-historial" style="border-left-color: #15803d;">
                <strong>✅ Pago Aprobado (${p.operacion})</strong><br>
                <span>Trámite: ${p.tramite}</span><br>
                <span>Monto: <strong>S/ ${p.monto}</strong> | Vía: <strong>${p.metodo}</strong> (${p.hora})</span>
            </div>
        `).join('');

        formPago.reset();
        montoPagarEl.textContent = 'S/ 0.00';
        camposYape.classList.remove('oculto');
        camposTarjeta.classList.add('oculto');
        opcionYape.classList.add('active');
        opcionTarjeta.classList.remove('active');
    });

    // Inicializar datos
    cargarSelectsTramites();
    renderizarTramites();
    renderizarReservas();
    actualizarColaTiempoReal();
});
