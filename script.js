// ===== FUNCIONES FIJAS DEL MENÚ =====
function toggleMenu(titulo) {
  const seccion = titulo.nextElementSibling;
  if (!seccion) return;
  seccion.style.display = seccion.style.display === "block" ? "none" : "block";
}
function toggleCantidad(checkbox) {
  const item = checkbox.closest(".item");
  if (!item) return;
  const cantidad = item.querySelector(".cantidad");
  if (!cantidad) return;
  if (checkbox.checked) {
    cantidad.disabled = false;
    if (Number(cantidad.value) === 0) cantidad.value = 1;
  } else {
    cantidad.value = 0;
    cantidad.disabled = true;
  }
  calcularTotal();
}
function toggleDescripcion(checkbox) {
  const item = checkbox.closest(".item");
  if (!item) return;
  const desc = item.querySelector(".descripcion");
  if (!desc) return;
  desc.style.display = checkbox.checked ? "block" : "none";
}
function calcularTotal() {
  let subtotal = 0;
  let contadorEmpaque = 0;
  document.querySelectorAll(".check-plato").forEach(cb => {
    if (!cb.checked) return;
    const item = cb.closest(".item");
    if (!item) return;
    const cantidad = Number(item.querySelector(".cantidad")?.value) || 0;
    if (cantidad <= 0) return;
    const sel = item.querySelector(".tamano");
    const precio = sel ? Number(sel.value) : Number(item.querySelector(".item-linea span")?.dataset.precio);
    subtotal += (precio || 0) * cantidad;
    contadorEmpaque += cantidad;
  });
  const tipoEntrega = document.getElementById("tipoEntrega")?.value;
  // [SI EL RESTAURANTE COBRA DOMICILIO: descomentar]
  // if (tipoEntrega === "A domicilio") subtotal += COSTO_DOMICILIO;
  // [SI EL RESTAURANTE COBRA EMPAQUE: descomentar]
  // let empaque = (tipoEntrega === "Comer dentro del local") ? 0 : contadorEmpaque * 1500;
  // subtotal += empaque;
  document.getElementById("total").innerText = "$" + subtotal.toLocaleString("es-CO");
  document.getElementById("totalPedido").value = subtotal;
}

// ===== COPIAR DATOS DE PAGO =====
function copiarDato(btn, texto) {
  const listo = () => {
    btn.textContent = "✅ Copiado";
    btn.classList.add("ok");
    setTimeout(() => { btn.textContent = "📋 Copiar"; btn.classList.remove("ok"); }, 2000);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(texto).then(listo).catch(() => copiarAlterno(texto, listo));
  } else {
    copiarAlterno(texto, listo);
  }
}
function copiarAlterno(texto, listo) {
  const ta = document.createElement("textarea");
  ta.value = texto; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); listo(); } catch (e) {}
  document.body.removeChild(ta);
}


// ===== CONFIGURACIÓN =====
const NUMERO_WHATSAPP = "573334330333";
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdAkAKppCJF-8kvsIuecxXRLSHvpXcpjU5EN_ad4Pq8jFFBjw/formResponse";

// ===== TIPO DE ENTREGA =====
const tipoEntrega = document.getElementById("tipoEntrega");
tipoEntrega.addEventListener("change", () => {
  const v = tipoEntrega.value;
  document.getElementById("direccionField").style.display = v === "A domicilio" ? "block" : "none";
  document.getElementById("costoDomicilio").style.display = v === "A domicilio" ? "block" : "none";
  document.getElementById("direccion").required = v === "A domicilio";
  const mesa = document.getElementById("mesaField");
  if (mesa) mesa.style.display = v === "Comer dentro del local" ? "block" : "none";
  calcularTotal();
});

// ===== TIPO DE PAGO =====
const tipoPago = document.getElementById("tipoPago");
const MAPA_PAGO = {"Efectivo":"efectivoField","Llave":"infoLlave","Bancolombia":"infoBanco"};
tipoPago.addEventListener("change", () => {
  const ef = document.getElementById("efectivoField");
  if (ef) ef.style.display = "none";
  document.querySelectorAll(".info-transferencia").forEach(c => c.style.display = "none");
  const idc = MAPA_PAGO[tipoPago.value];
  const info = document.getElementById("infoPago");
  if (idc === "efectivoField") { if (ef) ef.style.display = "block"; info.style.display = "none"; }
  else if (idc) { document.getElementById(idc).style.display = "block"; info.style.display = "block"; }
  else { info.style.display = "none"; }
});

// ===== FACTURA ELECTRÓNICA =====
document.getElementById("factura").addEventListener("change", (e) => {
  document.getElementById("nitField").style.display = e.target.checked ? "block" : "none";
});
// ===== ANTICIPO 40% =====
const formPedido = document.getElementById("pedidoForm");
function mostrarAnticipo() {
  const t = Number(document.getElementById("totalPedido").value) || 0;
  document.querySelector("#anticipo b").innerText = "$" + Math.round(t * 0.4).toLocaleString("es-CO");
}
formPedido.addEventListener("change", mostrarAnticipo);
formPedido.addEventListener("input", mostrarAnticipo);


// ===== CANTIDAD: al tocar el número se borra para escribir directo =====
document.addEventListener("focusin", (e) => {
  const t = e.target;
  if (t.matches && t.matches(".cantidad, .num-platos") && !t.disabled) { t.dataset.prev = t.value; t.value = ""; }
});
document.addEventListener("focusout", (e) => {
  const t = e.target;
  if (t.matches && t.matches(".cantidad, .num-platos") && t.value === "") t.value = t.dataset.prev || "1";
});

// ===== BOTÓN ATRÁS DEL TELÉFONO: cierra categorías en vez de salir de la web =====
const abiertas = [];
let ignorarPop = false;
history.pushState({ menu: 1 }, "");
document.addEventListener("click", (e) => {
  const h = e.target.closest("h2[onclick]");
  if (!h) return;
  const sec = h.nextElementSibling;
  if (sec.style.display === "block") { abiertas.push(sec); history.pushState({ cat: 1 }, ""); }
  else { const i = abiertas.indexOf(sec); if (i > -1) { abiertas.splice(i, 1); ignorarPop = true; history.back(); } }
});
window.addEventListener("popstate", () => {
  if (ignorarPop) { ignorarPop = false; return; }
  const sec = abiertas.pop();
  if (sec) { sec.style.display = "none"; return; }
  const total = Number(document.getElementById("totalPedido").value) || 0;
  if (total > 0 && !confirm("¿Salir del menú? Se perderá tu pedido.")) { history.pushState({ menu: 1 }, ""); return; }
  ignorarPop = true; history.back();
});

// ===== HORA EN FORMATO AM/PM =====
function hora12(h) {
  if (!h) return "";
  let [hh, mm] = h.split(":").map(Number);
  const ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12 || 12;
  return hh + ":" + String(mm).padStart(2, "0") + " " + ampm;
}

// ===== ENVÍO POR WHATSAPP =====
document.getElementById("pedidoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const lineas = [];
  let totalUnidades = 0;
  document.querySelectorAll(".check-plato").forEach(cb => {
    if (!cb.checked) return;
    const item = cb.closest(".item");
    const cant = Number(item.querySelector(".cantidad").value) || 0;
    if (cant <= 0) return;
    totalUnidades += cant;
    const sel = item.querySelector(".sabor, .tamano");
    const variante = sel ? " (" + sel.options[sel.selectedIndex].text + ")" : "";
    const tagP = (item.querySelector(".plato-n")?.textContent || "").replace(" · ", " – ");
    lineas.push("• " + cant + " x " + cb.value + variante);
  });
  if (lineas.length === 0) { alert("Selecciona al menos un plato 🍔"); return; }
  const v = id => (document.getElementById(id)?.value || "").trim();
  let m = "*NUEVO PEDIDO – REFRIGERIOS*\n\n";
  m += "👤 Nombre: " + v("nombre") + "\n📞 Teléfono: " + v("telefono") + "\n";
  if (v("empresa")) m += "🏢 Empresa/evento: " + v("empresa") + "\n";
  m += "📅 Fecha de entrega: " + v("fechaEvento") + "\n";
m += "⏰ Hora de entrega: " + hora12(v("horaEvento")) + "\n";
  m += "\n🍽️ *Pedido:*\n" + lineas.join("\n") + "\n\n";
  m += "📦 Entrega: " + v("tipoEntrega") + "\n";
  if (v("tipoEntrega") === "A domicilio") {
    m += "📍 Dirección: " + v("direccion") + "\n";
    m += "ℹ️ El costo del domicilio depende del barrio y se cuadra por WhatsApp.\n";
  }
  if (v("tipoEntrega") === "Comer dentro del local") m += "🔢 Mesa: " + v("numeroMesa") + "\n";
  m += "💰 Pago: " + v("tipoPago") + "\n";
  if (v("tipoPago") === "Efectivo") m += "💵 Paga con: " + v("efectivoCliente") + "\n";
  if (v("especificaciones")) m += "📒 Especificaciones: " + v("especificaciones") + "\n";
  m += "\n💸 *Total: " + document.getElementById("total").innerText + "*";

  m += "\n💳 Anticipo 40%: " + document.querySelector("#anticipo b").innerText;
  if (document.getElementById("factura").checked) m += "\n🧾 Factura electrónica: " + v("nit");
  const btn = e.target.querySelector(".btn");
  btn.disabled = true;
  setTimeout(() => { btn.disabled = false; }, 5000);

  // ===== GUARDAR EN GOOGLE SHEETS (vía Google Forms) =====
  const total = Number(document.getElementById("totalPedido").value) || 0;
  const anticipo = Math.round(total * 0.4);
  const saldo = total - anticipo;
  const conFactura = document.getElementById("factura").checked;
  const medioPago = v("tipoPago") + (v("tipoPago") === "Efectivo" && v("efectivoCliente") ? " – paga con " + v("efectivoCliente") : "");

  const datos = new FormData();
  datos.append("entry.960236388",  v("nombre"));
  datos.append("entry.341891077",  v("empresa"));
  datos.append("entry.426625429",  v("telefono"));
  datos.append("entry.1080599571", lineas.join(" | "));
  datos.append("entry.2022477435", totalUnidades);
  datos.append("entry.905302973",  v("fechaEvento"));
  datos.append("entry.936283888",  hora12(v("horaEvento")));
  datos.append("entry.1906542608", v("tipoEntrega"));
  datos.append("entry.1040081522", v("tipoEntrega") === "A domicilio" ? v("direccion") : "");
  datos.append("entry.13490525",   conFactura ? v("nit") : "");
  datos.append("entry.1360531528", anticipo);
  datos.append("entry.903191516",  saldo);
  datos.append("entry.389241546",  medioPago);
  datos.append("entry.1524825843", v("especificaciones"));
  datos.append("entry.1154407730", total);
  fetch(FORM_URL, { method: "POST", mode: "no-cors", body: datos, keepalive: true }).catch(() => {});

  // Pausa corta para que el envío a Sheets salga antes de abrir WhatsApp
  setTimeout(() => {
    window.location.href = "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(m);
  }, 400);
});