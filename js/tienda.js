/* =========================================================
   Tinta Andina · tienda.js
   Hace funcionar: catálogo de libros, carrito con stock, registro
   e inicio de sesión, pago simulado (Yape, Plin, Visa de prueba)
   y formulario de consultas.

   IMPORTANTE: GitHub Pages no tiene base de datos. Todo se guarda
   en el navegador del visitante con localStorage (demostración).
   ========================================================= */

/* ---------- 1. CATÁLOGO (15 libros reales, stock imaginario) ---------- */
const PRODUCTOS = [
  {"id": "b01", "nombre": "La ciudad y los perros", "cat": "peruana", "autor": "Mario Vargas Llosa", "editorial": "Debolsillo", "desc": "La vida de un grupo de cadetes en el Colegio Militar Leoncio Prado.", "precio": 34.9, "stock": 8, "img": "la-ciudad-y-los-perros"},
  {"id": "b02", "nombre": "Todas las sangres", "cat": "peruana", "autor": "José María Arguedas", "editorial": "", "desc": "Un retrato del Perú andino y sus conflictos sociales.", "precio": 75.0, "stock": 4, "img": "todas-las-sangres"},
  {"id": "b03", "nombre": "Paco Yunque", "cat": "peruana", "autor": "César Vallejo", "editorial": "Penguin Random House", "desc": "El clásico cuento escolar sobre la injusticia y la amistad.", "precio": 59.0, "stock": 6, "img": "paco-yunque"},
  {"id": "b04", "nombre": "Harry Potter y la piedra filosofal", "cat": "fantasia", "autor": "J. K. Rowling", "editorial": "Salamandra", "desc": "El primer año de Harry en el Colegio Hogwarts de Magia y Hechicería.", "precio": 52.9, "stock": 10, "img": "harry-potter-piedra-filosofal"},
  {"id": "b05", "nombre": "El Hobbit (edición ilustrada)", "cat": "fantasia", "autor": "J. R. R. Tolkien", "editorial": "Minotauro", "desc": "La aventura de Bilbo Bolsón, con ilustraciones del propio autor.", "precio": 199.9, "stock": 2, "img": "el-hobbit-ilustrado"},
  {"id": "b06", "nombre": "Los juegos del hambre", "cat": "fantasia", "autor": "Suzanne Collins", "editorial": "Molino", "desc": "Katniss Everdeen se ofrece como tributo para salvar a su hermana.", "precio": 89.0, "stock": 7, "img": "los-juegos-del-hambre"},
  {"id": "b07", "nombre": "Cien años de soledad", "cat": "clasicos", "autor": "Gabriel García Márquez", "editorial": "Debolsillo", "desc": "La historia de la familia Buendía en el pueblo de Macondo.", "precio": 34.9, "stock": 9, "img": "cien-anos-de-soledad"},
  {"id": "b08", "nombre": "1984", "cat": "clasicos", "autor": "George Orwell", "editorial": "Debolsillo", "desc": "Una sociedad vigilada por el Gran Hermano.", "precio": 28.9, "stock": 12, "img": "1984-orwell"},
  {"id": "b09", "nombre": "El principito", "cat": "clasicos", "autor": "Antoine de Saint-Exupéry", "editorial": "Océano (ilustrado por Pablo Bernasconi)", "desc": "Un piloto perdido en el desierto conoce a un pequeño príncipe.", "precio": 75.0, "stock": 5, "img": "el-principito"},
  {"id": "b10", "nombre": "El psicoanalista", "cat": "suspenso", "autor": "John Katzenbach", "editorial": "Penguin Random House", "desc": "Un psicoanalista tiene quince días para descubrir quién lo amenaza.", "precio": 34.9, "stock": 6, "img": "el-psicoanalista"},
  {"id": "b11", "nombre": "Misery", "cat": "suspenso", "autor": "Stephen King", "editorial": "Penguin Random House", "desc": "Un escritor queda atrapado en la casa de su admiradora número uno.", "precio": 40.9, "stock": 5, "img": "misery"},
  {"id": "b12", "nombre": "La larga marcha", "cat": "suspenso", "autor": "Stephen King", "editorial": "Debolsillo", "desc": "Cien jóvenes participan en una competencia donde detenerse no es opción.", "precio": 34.9, "stock": 4, "img": "la-larga-marcha"},
  {"id": "b13", "nombre": "Hábitos atómicos", "cat": "noficcion", "autor": "James Clear", "editorial": "Paidós", "desc": "Cómo pequeños cambios diarios generan grandes resultados.", "precio": 59.9, "stock": 8, "img": "habitos-atomicos"},
  {"id": "b14", "nombre": "Padre rico, padre pobre", "cat": "noficcion", "autor": "Robert T. Kiyosaki", "editorial": "Debolsillo", "desc": "Lecciones básicas sobre el dinero y la educación financiera.", "precio": 34.9, "stock": 7, "img": "padre-rico-padre-pobre"},
  {"id": "b15", "nombre": "Sapiens. De animales a dioses", "cat": "noficcion", "autor": "Yuval Noah Harari", "editorial": "Debate", "desc": "Una breve historia de la humanidad.", "precio": 58.9, "stock": 6, "img": "sapiens"}
];

const CATEGORIAS = {
  peruana: "Literatura peruana",
  fantasia: "Fantasía y juvenil",
  clasicos: "Clásicos",
  suspenso: "Suspenso y terror",
  noficcion: "No ficción"
};

// Pega aquí el enlace de tu formulario de Formspree (https://formspree.io)
// Ejemplo: "https://formspree.io/f/abcdwxyz"
const FORMSPREE_URL = "";

/* ---------- 2. FUNCIONES DE APOYO PARA localStorage ---------- */
function leer(clave, valorPorDefecto) {
  try {
    const dato = localStorage.getItem(clave);
    return dato ? JSON.parse(dato) : valorPorDefecto;
  } catch (e) {
    return valorPorDefecto;
  }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* almacenamiento no disponible */ }
}
function soles(numero) {
  return "S/ " + numero.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function buscarProducto(id) {
  return PRODUCTOS.find(p => p.id === id);
}

/* ---------- 3. STOCK ----------
   stock disponible = stock inicial − unidades ya vendidas − unidades en el carrito */
function vendidos() { return leer("ta_vendidos", {}); }
function carrito() { return leer("ta_carrito", []); }

function stockDisponible(id) {
  const p = buscarProducto(id);
  const yaVendidos = vendidos()[id] || 0;
  const item = carrito().find(i => i.id === id);
  const enCarrito = item ? item.cantidad : 0;
  return Math.max(0, p.stock - yaVendidos - enCarrito);
}

/* ---------- 4. CARRITO ---------- */
function agregarAlCarrito(id) {
  if (stockDisponible(id) <= 0) {
    alertaSuave("Lo sentimos, ya no hay más stock de este libro.", "error");
    return;
  }
  const lista = carrito();
  const item = lista.find(i => i.id === id);
  if (item) { item.cantidad++; } else { lista.push({ id: id, cantidad: 1 }); }
  guardar("ta_carrito", lista);
  actualizarEncabezado();
  refrescarTarjetas();
  alertaSuave(buscarProducto(id).nombre + " se añadió al carrito.", "ok");
}

function cambiarCantidad(id, cambio) {
  const lista = carrito();
  const item = lista.find(i => i.id === id);
  if (!item) return;
  if (cambio > 0 && stockDisponible(id) <= 0) {
    alertaSuave("No hay más stock de este libro.", "error");
    return;
  }
  item.cantidad += cambio;
  guardar("ta_carrito", lista.filter(i => i.cantidad > 0));
  pintarCarrito();
  actualizarEncabezado();
}

function quitarDelCarrito(id) {
  guardar("ta_carrito", carrito().filter(i => i.id !== id));
  pintarCarrito();
  actualizarEncabezado();
}

function totalCarrito() {
  return carrito().reduce((suma, i) => suma + buscarProducto(i.id).precio * i.cantidad, 0);
}
function unidadesCarrito() {
  return carrito().reduce((suma, i) => suma + i.cantidad, 0);
}

/* ---------- 5. ENCABEZADO: contador del carrito y sesión ---------- */
function actualizarEncabezado() {
  const contador = document.getElementById("contador-carrito");
  const total = document.getElementById("total-carrito");
  if (contador) contador.textContent = unidadesCarrito();
  if (total) total.textContent = soles(totalCarrito());

  const zona = document.getElementById("zona-sesion");
  const sesion = leer("ta_sesion", null);
  if (zona) {
    if (sesion) {
      zona.innerHTML = '<span class="saludo">Hola, ' + sesion.nombre.split(" ")[0] + '</span>' +
        '<button class="boton-salir" id="boton-salir" type="button">Salir</button>';
      document.getElementById("boton-salir").addEventListener("click", cerrarSesion);
    } else {
      zona.innerHTML = '<a class="enlace-ingreso" href="login.html">👤 <span>Ingresar / Registro</span></a>';
    }
  }
}

/* ---------- 6. TARJETAS DE PRODUCTO ---------- */
function htmlTarjeta(p) {
  const disponible = stockDisponible(p.id);
  let claseStock = "stock-ok", textoStock = "Stock: " + disponible + " unid.";
  if (disponible === 0) { claseStock = "stock-agotado"; textoStock = "Agotado"; }
  else if (disponible <= 2) { claseStock = "stock-bajo"; textoStock = "¡Últimas " + disponible + " unid.!"; }
  return '<article class="tarjeta-producto">' +
    '<img src="img/libros/' + p.img + '.jpg" alt="Portada de ' + p.nombre + '" width="250" height="250" loading="lazy">' +
    '<span class="etiqueta">' + CATEGORIAS[p.cat] + '</span>' +
    '<h3>' + p.nombre + '</h3>' +
    '<p class="autor">' + p.autor + (p.editorial ? ' · ' + p.editorial : '') + '</p>' +
    '<p class="specs">' + p.desc + '</p>' +
    '<p class="precio">' + soles(p.precio) + '</p>' +
    '<p class="stock ' + claseStock + '">' + textoStock + '</p>' +
    '<button class="boton boton-bloque" type="button" data-agregar="' + p.id + '"' + (disponible === 0 ? " disabled" : "") + '>' +
    (disponible === 0 ? "Agotado" : "Añadir al carrito") + '</button>' +
    '</article>';
}

function conectarBotones(contenedor) {
  contenedor.querySelectorAll("[data-agregar]").forEach(boton => {
    boton.addEventListener("click", () => agregarAlCarrito(boton.dataset.agregar));
  });
}

function pintarDestacados() {
  const zona = document.getElementById("productos-destacados");
  if (!zona) return;
  const ids = ["b01", "b05", "b07", "b13"];
  zona.innerHTML = ids.map(id => htmlTarjeta(buscarProducto(id))).join("");
  conectarBotones(zona);
}

function pintarCatalogo() {
  const zona = document.getElementById("catalogo");
  if (!zona) return;
  const marcadas = [...document.querySelectorAll(".filtros input:checked")].map(c => c.value);
  const parametros = new URLSearchParams(location.search);
  const texto = (parametros.get("q") || "").trim().toLowerCase();

  let lista = PRODUCTOS;
  if (marcadas.length) lista = lista.filter(p => marcadas.includes(p.cat));
  if (texto) lista = lista.filter(p => (p.nombre + " " + p.autor + " " + p.editorial + " " + p.desc).toLowerCase().includes(texto));

  const info = document.getElementById("resultado-busqueda");
  if (info) info.textContent = texto ? 'Resultados para "' + texto + '": ' + lista.length + " libro(s)" : lista.length + " libro(s)";

  zona.innerHTML = lista.length ? lista.map(htmlTarjeta).join("") : "<p>No encontramos productos con ese filtro.</p>";
  conectarBotones(zona);

  // Ruta (migas de pan)
  const ruta = document.getElementById("ruta-actual");
  if (ruta) ruta.textContent = marcadas.length === 1 ? CATEGORIAS[marcadas[0]] : "Todos los libros";
}

function prepararFiltros() {
  const filtros = document.querySelectorAll(".filtros input");
  if (!filtros.length) return;
  const cat = new URLSearchParams(location.search).get("cat");
  filtros.forEach(f => {
    if (f.value === cat) f.checked = true;
    f.addEventListener("change", pintarCatalogo);
  });
  const limpiar = document.getElementById("limpiar-filtros");
  if (limpiar) limpiar.addEventListener("click", () => { filtros.forEach(f => f.checked = false); pintarCatalogo(); });
  const buscador = document.querySelector(".buscador input");
  const q = new URLSearchParams(location.search).get("q");
  if (buscador && q) buscador.value = q;
}

function refrescarTarjetas() { pintarDestacados(); pintarCatalogo(); }

/* ---------- 7. PÁGINA DEL CARRITO ---------- */
function pintarCarrito() {
  const cuerpo = document.getElementById("cuerpo-carrito");
  if (!cuerpo) return;
  const lista = carrito();
  const vacio = document.getElementById("carrito-vacio");
  const tabla = document.getElementById("tabla-carrito");

  if (!lista.length) {
    tabla.hidden = true; vacio.hidden = false;
  } else {
    tabla.hidden = false; vacio.hidden = true;
    cuerpo.innerHTML = lista.map(i => {
      const p = buscarProducto(i.id);
      return '<tr>' +
        '<td data-titulo="Producto"><div class="producto-celda"><img src="img/libros/' + p.img + '.jpg" alt="">' + p.nombre + '</div></td>' +
        '<td data-titulo="Precio">' + soles(p.precio) + '</td>' +
        '<td data-titulo="Cantidad"><div class="cantidad">' +
          '<button type="button" aria-label="Quitar uno" data-menos="' + p.id + '">−</button>' +
          '<strong>' + i.cantidad + '</strong>' +
          '<button type="button" aria-label="Agregar uno" data-mas="' + p.id + '">+</button></div></td>' +
        '<td data-titulo="Subtotal">' + soles(p.precio * i.cantidad) + '</td>' +
        '<td data-titulo=""><button class="boton-quitar" type="button" data-quitar="' + p.id + '">Quitar</button></td>' +
        '</tr>';
    }).join("");
    cuerpo.querySelectorAll("[data-menos]").forEach(b => b.addEventListener("click", () => cambiarCantidad(b.dataset.menos, -1)));
    cuerpo.querySelectorAll("[data-mas]").forEach(b => b.addEventListener("click", () => cambiarCantidad(b.dataset.mas, 1)));
    cuerpo.querySelectorAll("[data-quitar]").forEach(b => b.addEventListener("click", () => quitarDelCarrito(b.dataset.quitar)));
  }
  pintarResumen();
}

function pintarResumen() {
  document.querySelectorAll(".resumen-unidades").forEach(e => e.textContent = unidadesCarrito());
  document.querySelectorAll(".resumen-total").forEach(e => e.textContent = soles(totalCarrito()));
  const irPagar = document.getElementById("ir-a-pagar");
  if (irPagar) irPagar.classList.toggle("desactivado", !carrito().length);
}

/* ---------- 8. REGISTRO E INICIO DE SESIÓN ---------- */
function prepararLogin() {
  const formRegistro = document.getElementById("form-registro");
  const formIngreso = document.getElementById("form-ingreso");
  if (!formRegistro || !formIngreso) return;

  formRegistro.addEventListener("submit", e => {
    e.preventDefault();
    const nombre = formRegistro.nombre.value.trim();
    const correo = formRegistro.correo.value.trim().toLowerCase();
    const clave = formRegistro.clave.value;
    const clave2 = formRegistro.clave2.value;
    const msj = document.getElementById("msj-registro");
    const usuarios = leer("ta_usuarios", []);

    if (clave.length < 6) return mostrar(msj, "La clave debe tener al menos 6 caracteres.", false);
    if (clave !== clave2) return mostrar(msj, "Las claves no coinciden.", false);
    if (usuarios.some(u => u.correo === correo)) return mostrar(msj, "Ese correo ya está registrado. Inicia sesión.", false);

    usuarios.push({ nombre: nombre, correo: correo, clave: clave });
    guardar("ta_usuarios", usuarios);
    formRegistro.reset();
    mostrar(msj, "¡Cuenta creada! Ahora inicia sesión con tu correo y clave.", true);
  });

  formIngreso.addEventListener("submit", e => {
    e.preventDefault();
    const correo = formIngreso.correo.value.trim().toLowerCase();
    const clave = formIngreso.clave.value;
    const msj = document.getElementById("msj-ingreso");
    const usuario = leer("ta_usuarios", []).find(u => u.correo === correo && u.clave === clave);

    if (!usuario) return mostrar(msj, "Correo o clave incorrectos.", false);
    guardar("ta_sesion", { nombre: usuario.nombre, correo: usuario.correo });
    mostrar(msj, "Hola, " + usuario.nombre + ". Ingresaste correctamente.", true);
    actualizarEncabezado();
    const volver = new URLSearchParams(location.search).get("volver");
    if (volver === "pago") setTimeout(() => location.href = "pago.html", 900);
  });
}

function cerrarSesion() {
  localStorage.removeItem("ta_sesion");
  actualizarEncabezado();
  if (document.body.dataset.pagina === "pago") location.reload();
}

/* ---------- 9. PAGO SIMULADO (no procesa dinero) ---------- */
function prepararPago() {
  const form = document.getElementById("form-pago");
  if (!form) return;
  const sesion = leer("ta_sesion", null);
  const bloqueo = document.getElementById("pago-bloqueado");
  const confirmacion = document.getElementById("pedido-confirmado");

  // Lista resumida del pedido
  const lista = document.getElementById("lista-pedido");
  lista.innerHTML = carrito().map(i => {
    const p = buscarProducto(i.id);
    return '<div class="total-fila"><span>' + i.cantidad + ' × ' + p.nombre + '</span><span>' + soles(p.precio * i.cantidad) + '</span></div>';
  }).join("") || "<p>Tu carrito está vacío.</p>";
  pintarResumen();

  if (!sesion) { bloqueo.hidden = false; form.hidden = true; return; }
  if (!carrito().length) { form.querySelector("button[type=submit]").disabled = true; }

  // Mostrar el detalle del método elegido
  const radios = form.querySelectorAll("input[name=metodo]");
  function mostrarMetodo() {
    radios.forEach(r => {
      document.getElementById("detalle-" + r.value).hidden = !r.checked;
    });
  }
  radios.forEach(r => r.addEventListener("change", mostrarMetodo));
  mostrarMetodo();

  form.addEventListener("submit", e => {
    e.preventDefault();
    const msj = document.getElementById("msj-pago");
    if (!carrito().length) return mostrar(msj, "Tu carrito está vacío.", false);
    const metodo = form.metodo.value;

    if (metodo === "yape" || metodo === "plin") {
      const codigo = form["codigo-" + metodo].value.trim();
      if (!/^\d{6,8}$/.test(codigo)) return mostrar(msj, "Escribe el código de operación de " + metodo.toUpperCase() + " (6 a 8 números).", false);
    }
    if (metodo === "visa") {
      const numero = form.tarjeta.value.replace(/\s/g, "");
      const venc = form.vencimiento.value.trim();
      const cvv = form.cvv.value.trim();
      if (!esTarjetaDePrueba(numero)) return mostrar(msj, "Usa solo un número de tarjeta Visa de PRUEBA (ej.: 4111 1111 1111 1111).", false);
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(venc)) return mostrar(msj, "Vencimiento con formato MM/AA.", false);
      if (!/^\d{3}$/.test(cvv)) return mostrar(msj, "El CVV tiene 3 números.", false);
    }

    // Registrar el pedido (sin guardar datos de tarjeta)
    const numeroPedido = "TA-" + Date.now().toString().slice(-6);
    const pedidos = leer("ta_pedidos", []);
    pedidos.push({ numero: numeroPedido, cliente: sesion.correo, metodo: metodo, items: carrito(), total: totalCarrito(), fecha: new Date().toLocaleString("es-PE") });
    guardar("ta_pedidos", pedidos);

    // Descontar el stock vendido
    const v = vendidos();
    carrito().forEach(i => { v[i.id] = (v[i.id] || 0) + i.cantidad; });
    guardar("ta_vendidos", v);

    // Vaciar el carrito
    guardar("ta_carrito", []);
    actualizarEncabezado();
    form.hidden = true;
    confirmacion.hidden = false;
    document.getElementById("numero-pedido").textContent = numeroPedido;
    document.getElementById("metodo-usado").textContent = metodo.toUpperCase();
    lista.innerHTML = "<p>Pedido registrado. El carrito quedó vacío.</p>";
    pintarResumen();
  });
}

// Solo acepta tarjetas Visa de prueba: empiezan con 4, tienen 16 dígitos y pasan el algoritmo de Luhn.
function esTarjetaDePrueba(numero) {
  const pruebas = ["4111111111111111", "4242424242424242", "4012888888881881"];
  if (!pruebas.includes(numero)) return false;
  let suma = 0;
  for (let i = 0; i < numero.length; i++) {
    let d = parseInt(numero[numero.length - 1 - i], 10);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    suma += d;
  }
  return suma % 10 === 0;
}

/* ---------- 10. FORMULARIO DE CONSULTAS ---------- */
function prepararContacto() {
  const form = document.getElementById("form-contacto");
  if (!form) return;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const msj = document.getElementById("msj-contacto");
    const datos = { nombre: form.nombre.value.trim(), correo: form.correo.value.trim(), mensaje: form.mensaje.value.trim() };
    if (!datos.nombre || !datos.correo || !datos.mensaje) return mostrar(msj, "Completa todos los campos.", false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.correo)) return mostrar(msj, "Escribe un correo válido.", false);

    // Se guarda también en el navegador
    const consultas = leer("ta_consultas", []);
    consultas.push({ ...datos, fecha: new Date().toLocaleString("es-PE") });
    guardar("ta_consultas", consultas);

    if (FORMSPREE_URL) {
      try {
        const r = await fetch(FORMSPREE_URL, { method: "POST", headers: { "Accept": "application/json" }, body: new FormData(form) });
        if (!r.ok) throw new Error();
      } catch (err) {
        return mostrar(msj, "Se guardó tu consulta, pero no se pudo enviar al correo. Inténtalo de nuevo.", false);
      }
    }
    form.reset();
    mostrar(msj, "¡Gracias, " + datos.nombre + "! Recibimos tu consulta y te responderemos pronto.", true);
  });
}

/* ---------- 11. UTILIDADES ---------- */
function mostrar(elemento, texto, exito) {
  elemento.textContent = texto;
  elemento.className = "mensaje " + (exito ? "ok" : "error");
}

function alertaSuave(texto, tipo) {
  let caja = document.getElementById("alerta-flotante");
  if (!caja) {
    caja = document.createElement("div");
    caja.id = "alerta-flotante";
    caja.setAttribute("role", "status");
    caja.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:50;padding:12px 20px;border-radius:8px;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,.18);max-width:90%;text-align:center;";
    document.body.appendChild(caja);
  }
  caja.textContent = texto;
  caja.style.background = tipo === "error" ? "#FEE2E2" : "#DCFCE7";
  caja.style.color = tipo === "error" ? "#B91C1C" : "#15803D";
  caja.style.display = "block";
  clearTimeout(caja.temporizador);
  caja.temporizador = setTimeout(() => caja.style.display = "none", 2600);
}

function prepararMenuMovil() {
  const boton = document.querySelector(".boton-menu");
  const lista = document.querySelector(".menu ul");
  if (boton && lista) {
    boton.addEventListener("click", () => {
      lista.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", lista.classList.contains("abierto"));
    });
  }
}

/* ---------- 12. INICIO: se ejecuta en todas las páginas ---------- */
document.addEventListener("DOMContentLoaded", () => {
  actualizarEncabezado();
  prepararMenuMovil();
  prepararFiltros();
  pintarDestacados();
  pintarCatalogo();
  pintarCarrito();
  prepararLogin();
  prepararPago();
  prepararContacto();
  const anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();
});
