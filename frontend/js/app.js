const API_URL = 'http://localhost:3000/api/lotes';

// ================= TOAST =================
function showToast(msg) {
  let toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = msg;

  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 100);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ================= NAVEGACIÓN =================
function navigate(view, el) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.getElementById('view-' + view).classList.add('active');

  if (el) el.classList.add('active');

  // 🔥 ACTUALIZAR VISTAS
  if (view === 'recibo') {
    cargarContribuyentes();
  }

  if (view === 'corte') {
    renderCorte();
  }
}

// ================= STORAGE (SIMULACIÓN BD) =================

function getLotes() {
  return JSON.parse(localStorage.getItem('lotes')) || [];
}

function saveLotes(data) {
  localStorage.setItem('lotes', JSON.stringify(data));
}

// ================= GUARDAR =================

async function guardarLote() {
  const btn = event.target;
  btn.classList.add('loading');

  const data = {
    nombre_dueno: document.getElementById('nombre_dueno').value,
    numero_contrato: document.getElementById('numero_contrato').value,
    numero_predial: document.getElementById('numero_predial').value,
    precio: parseFloat(document.getElementById('precio').value) || 0,
    calle: document.getElementById('calle').value,
    colonia: document.getElementById('colonia').value,
    localidad: document.getElementById('localidad').value,
    tipo_contrato: document.getElementById('tipo_contrato').value
  };

  // 🔥 VALIDACIÓN - INCLUIR PRECIO
  if (!data.nombre_dueno || !data.numero_contrato || !data.numero_predial || !data.precio) {
    showToast('Completa: Nombre, Contrato, Predial y Precio');
    btn.classList.remove('loading');
    return;
  }

  // 💾 Guardar en "BD fake"
  const lotes = getLotes();
  lotes.push(data);
  saveLotes(lotes);

  limpiarFormulario();
  renderTabla();

  showToast('Registro guardado correctamente');

  btn.classList.remove('loading');
}

// ================= LIMPIAR =================
function limpiarFormulario() {
  document.querySelectorAll('#view-agregar input, #view-agregar select, #view-agregar textarea')
    .forEach(el => el.value = '');
}

// ================= TABLA =================


// 🔥 NUEVA FUNCIÓN - OBTENER ESTADO DE TOMA
function obtenerEstadoToma(numero_contrato) {
  const recibos = getRecibos();
  
  // Obtener último recibo del contrato
  const ultimoRecibo = recibos
    .filter(r => r.contrato === numero_contrato && r.estado === 'activo')
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];

  if (!ultimoRecibo) {
    return { estado: 'sin_pago', dias: null, clase: 'sin-pago' };
  }

  // Calcular días desde último pago
  const fechaUltimoPago = new Date(ultimoRecibo.fecha);
  const hoy = new Date();
  const diasTranscurridos = Math.floor((hoy - fechaUltimoPago) / (1000 * 60 * 60 * 24));

  // 365 días = 1 año
  const enRetardo = diasTranscurridos > 365;

  return {
    estado: enRetardo ? 'retardo' : 'al_corriente',
    dias: diasTranscurridos,
    clase: enRetardo ? 'toma-retardo' : 'toma-corriente'
  };
}

// 📌 MODIFICAR renderTabla() para mostrar clasificación
function renderTabla() {
  const tbody = document.querySelector('#view-buscar tbody');
  const lotes = getLotes();

  tbody.innerHTML = '';

  lotes.forEach(l => {
    const estadoToma = obtenerEstadoToma(l.numero_contrato);
    const badgeEstado = `
      <span class="badge ${estadoToma.clase}">
        ${estadoToma.estado === 'al_corriente' ? '✓ Al corriente' : 
          estadoToma.estado === 'retardo' ? '⚠ Retardo' : 
          '✕ Sin pago'}
        ${estadoToma.dias !== null ? `(${estadoToma.dias} días)` : ''}
      </span>
    `;

    const row = `
      <tr class="${estadoToma.clase}">
        <td>${l.nombre_dueno}</td>
        <td>${l.numero_contrato}</td>
        <td>${l.calle}</td>
        <td>${badgeEstado}</td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

// ================= BUSCAR =================

function buscarDemo() {
  const input = document.querySelector('#view-buscar input').value.toLowerCase();
  const filas = document.querySelectorAll('#view-buscar tbody tr');
  
  let ultimoContrato = null;

  filas.forEach(f => {
    const texto = f.innerText.toLowerCase();
    const visible = texto.includes(input);
    f.style.display = visible ? '' : 'none';
    
    // 🔥 CAPTURAR CONTRATO SI HAY COINCIDENCIA
    if (visible && input.length > 0) {
      const celdas = f.querySelectorAll('td');
      ultimoContrato = celdas[1]?.innerText; // numero_contrato está en la 2ª columna
    }
  });

  // 📌 MOSTRAR ÚLTIMO RECIBO SI HAY RESULTADO
  if (ultimoContrato) {
    mostrarUltimoRecibo(ultimoContrato);
  } else if (input.length === 0) {
    document.getElementById('recibo_preview').innerHTML = '';
  }
}

function mostrarUltimoRecibo(numero_contrato) {
  const recibos = getRecibos();
  const ultimoRecibo = recibos
    .filter(r => r.contrato === numero_contrato)
    .pop(); // Obtener el último

  if (ultimoRecibo) {
    renderRecibo(ultimoRecibo);
  } else {
    document.getElementById('recibo_preview').innerHTML = '<p>Sin recibos registrados</p>';
  }
}

// =========== CORTE AUTOMÁTICA ====

// 🔥 AGREGAR FUNCIÓN DE FILTRO POR FECHAS
function obtenerRecibosFiltrados() {
  const fechaInicio = document.getElementById('fecha_inicio')?.value;
  const fechaFin = document.getElementById('fecha_fin')?.value;
  const recibos = getRecibos();

  if (!fechaInicio && !fechaFin) {
    return recibos; // Si no hay filtros, retornar todos
  }

  return recibos.filter(r => {
    const fechaRecibo = new Date(r.fecha);
    
    if (fechaInicio) {
      const inicio = new Date(fechaInicio);
      if (fechaRecibo < inicio) return false;
    }
    
    if (fechaFin) {
      const fin = new Date(fechaFin);
      fin.setHours(23, 59, 59); // Incluir todo el día final
      if (fechaRecibo > fin) return false;
    }
    
    return true;
  });
}

// 📌 MODIFICAR renderCorte() para usar filtro
function renderCorte() {
  const tbody = document.querySelector('#view-corte tbody');
  const recibos = obtenerRecibosFiltrados(); // 🔥 USO DEL FILTRO

  tbody.innerHTML = '';

  let total = 0;

  recibos.forEach((r, i) => {
    // 🔥 SOLO SUMAR RECIBOS ACTIVOS
    if (r.estado === 'activo') {
      total += r.total;
    }

    // 🔥 MARCAR VISUALMENTE SI ESTÁ CANCELADO
    const claseCancelado = r.estado === 'cancelado' ? 'recibo-cancelado' : '';

    tbody.innerHTML += `
      <tr class="${claseCancelado}">
        <td>#${i + 1}</td>
        <td>${r.nombre}</td>
        <td>$${r.total} ${r.estado === 'cancelado' ? '(Cancelado)' : ''}</td>
        <td>
          ${r.estado === 'activo' ? 
            `<button onclick="cancelarRecibo('${r.id}')">Cancelar</button>` 
            : '<span style="color:red">✗ Cancelado</span>'}
        </td>
      </tr>
    `;
  });

  tbody.innerHTML += `
    <tr>
      <td colspan="2"><b>Total</b></td>
      <td><b>$${total}</b></td>
      <td></td>
    </tr>
  `;
}

// 🔥 NUEVA FUNCIÓN - CANCELAR SIN ELIMINAR
function cancelarRecibo(id) {
  let recibos = getRecibos();
  
  const recibo = recibos.find(r => r.id === parseInt(id));
  
  if (!recibo) {
    showToast('Recibo no encontrado');
    return;
  }

  // 🔥 VALIDACIÓN: NO CANCELAR DOS VECES
  if (recibo.estado === 'cancelado') {
    showToast('Este recibo ya está cancelado');
    return;
  }

  // 📌 MARCAR COMO CANCELADO EN LUGAR DE ELIMINAR
  recibo.estado = 'cancelado';
  recibo.fecha_cancelacion = new Date().toLocaleDateString();

  localStorage.setItem('recibos', JSON.stringify(recibos));

  renderCorte();
  showToast('Recibo marcado como cancelado');
}

// 🔥 AGREGAR ESCUCHADOR PARA FILTROS
function iniciarFiltrosCorte() {
  const fechaInicio = document.getElementById('fecha_inicio');
  const fechaFin = document.getElementById('fecha_fin');
  
  if (fechaInicio) fechaInicio.addEventListener('change', renderCorte);
  if (fechaFin) fechaFin.addEventListener('change', renderCorte);
}

// ================= INIT =================
document.addEventListener('DOMContentLoaded', () => {
  renderTabla();
  cargarContribuyentes();
  renderCorte();
  iniciarFiltrosCorte(); // 🔥 INICIAR FILTROS
});

// ================ LOGIN =================

// 🔥 VARIABLE GLOBAL PARA CAJERO
let usuarioActual = localStorage.getItem('usuarioActual') || null;

function login() {
  const user = document.getElementById('user').value;
  const pass = document.getElementById('pass').value;

  if (user === 'admin' && pass === '1234') {
    // 💾 GUARDAR USUARIO LOGUEADO
    usuarioActual = user;
    localStorage.setItem('usuarioActual', user);
    
    // 📌 LLENAR CAJERO AUTOMÁTICAMENTE
    document.getElementById('cajero').value = user;
    
    showToast('Bienvenido ' + user);
    navigate('agregar');
  } else {
    showToast('Credenciales incorrectas');
  }
}

// ============= CARGAR CONTRIBUYENTES ======
function cargarContribuyentes() {
  const select = document.getElementById('select_contribuyente');
  const lotes = getLotes();

  select.innerHTML = '';

  lotes.forEach((l, i) => {
    select.innerHTML += `<option value="${i}">${l.nombre_dueno}</option>`;
  });
}

function limpiarFiltros() {
  document.getElementById('fecha_inicio').value = '';
  document.getElementById('fecha_fin').value = '';
  renderCorte();
  showToast('Filtros limpiados');
}

function generarRecibo() {
  const lotes = getLotes();
  const index = document.getElementById('select_contribuyente').value;
  const l = lotes[index];

  const cajero = usuarioActual || document.getElementById('cajero').value;

  const recibo = {
    nombre: l.nombre_dueno,
    contrato: l.numero_contrato,
    predial: l.numero_predial,
    domicilio: l.calle,
    metodo: document.getElementById('metodo_pago_recibo').value,
    cajero: cajero,
    fecha: new Date().toLocaleDateString(),
    total: l.precio,
    estado: 'activo',
    id: Date.now()
  };

  guardarRecibo(recibo);
  renderRecibo(recibo);
  renderCorte();

  showToast('Recibo generado');
}

function renderRecibo(r) {
  document.getElementById('recibo_preview').innerHTML = `
    <p><b>${r.nombre}</b></p>
    <p>Contrato: ${r.contrato}</p>
    <p>Predial: ${r.predial}</p>
    <p>${r.domicilio}</p>
    <p>Método: ${r.metodo}</p>
    <p>Cajero: ${r.cajero}</p>
    <p>Fecha: ${r.fecha}</p>
    <h3>Total a pagar: $${r.total.toFixed(2)}</h3>
  `;
}

// =========== CORTE AUTOMÁTICA ====
function getRecibos() {
  return JSON.parse(localStorage.getItem('recibos')) || [];
}

function guardarRecibo(r) {
  const recibos = getRecibos();
  recibos.push(r);
  localStorage.setItem('recibos', JSON.stringify(recibos));
}

function renderCorte() {
  const tbody = document.querySelector('#view-corte tbody');
  const recibos = obtenerRecibosFiltrados();

  tbody.innerHTML = '';

  let total = 0;

  recibos.forEach((r, i) => {
    // 🔥 SOLO SUMAR RECIBOS ACTIVOS
    if (r.estado === 'activo') {
      total += r.total;
    }

    // 🔥 MARCAR VISUALMENTE SI ESTÁ CANCELADO
    const claseCancelado = r.estado === 'cancelado' ? 'recibo-cancelado' : '';

    tbody.innerHTML += `
      <tr class="${claseCancelado}">
        <td>#${i + 1}</td>
        <td>${r.nombre}</td>
        <td>$${r.total} ${r.estado === 'cancelado' ? '(Cancelado)' : ''}</td>
        <td>
          ${r.estado === 'activo' ? 
            `<button onclick="cancelarRecibo('${r.id}')">Cancelar</button>` 
            : '<span style="color:red">✗ Cancelado</span>'}
        </td>
      </tr>
    `;
  });

  tbody.innerHTML += `
    <tr>
      <td colspan="2"><b>Total</b></td>
      <td><b>$${total}</b></td>
      <td></td>
    </tr>
  `;
}

// ============= CANCELACIÓN DE RECIBOS =============

function cancelarRecibo(id) {
  let recibos = getRecibos();
  
  const recibo = recibos.find(r => r.id === parseInt(id));
  
  if (!recibo) {
    showToast('Recibo no encontrado');
    return;
  }

  // 🔥 VALIDACIÓN: NO CANCELAR DOS VECES
  if (recibo.estado === 'cancelado') {
    showToast('Este recibo ya está cancelado');
    return;
  }

  // 📌 MARCAR COMO CANCELADO EN LUGAR DE ELIMINAR
  recibo.estado = 'cancelado';
  recibo.fecha_cancelacion = new Date().toLocaleDateString();

  localStorage.setItem('recibos', JSON.stringify(recibos));

  renderCorte();
  showToast('Recibo marcado como cancelado');
}