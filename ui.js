import {
  ErrorFJ,
  cancelarReserva,
  cargarEjemplo,
  confirmarReserva,
  crearReserva,
  crearSistema,
  describirReserva,
  describirServicio,
  procesarReserva,
  registrarCliente,
  registrarServicio,
  vaciar,
} from "./app.js";

const sistema = crearSistema();
const aviso = document.querySelector("#aviso");

function decir(texto, esError) {
  aviso.textContent = texto;
  aviso.className = esError ? "aviso error" : "aviso ok";
}

function intentar(accion) {
  try {
    decir(accion(), false);
    pintar();
  } catch (error) {
    if (error instanceof ErrorFJ) {
      decir(error.message, true);
    } else {
      decir("Ocurrió un error no previsto. La sesión sigue abierta.", true);
    }
  }
}

function valor(id) {
  return document.querySelector(id).value;
}

function limpiar(id) {
  document.querySelector(id).reset();
}

function lista(id, items, vacio, texto) {
  const ul = document.querySelector(id);
  ul.replaceChildren();
  if (!items.length) {
    const li = document.createElement("li");
    li.className = "vacio";
    li.textContent = vacio;
    ul.append(li);
    return;
  }
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = texto(item);
    ul.append(li);
  }
}

function pintar() {
  lista("#lista-clientes", sistema.clientes, "Todavía no hay clientes.", (cliente) => {
    return `${cliente.identificador} · ${cliente.nombre} · ${cliente.correo} · ${cliente.telefono}`;
  });
  lista("#lista-servicios", sistema.servicios, "Todavía no hay servicios.", describirServicio);
  lista("#lista-reservas", sistema.reservas, "Todavía no hay reservas.", describirReserva);
  document.querySelector("#conteo").textContent =
    `${sistema.clientes.length} clientes · ${sistema.servicios.length} servicios · ${sistema.reservas.length} reservas`;
}

document.querySelector("#form-cliente").addEventListener("submit", (evento) => {
  evento.preventDefault();
  intentar(() => {
    const mensaje = registrarCliente(sistema, {
      identificador: valor("#cliente-id"),
      nombre: valor("#cliente-nombre"),
      correo: valor("#cliente-correo"),
      telefono: valor("#cliente-telefono"),
    });
    limpiar("#form-cliente");
    return mensaje;
  });
});

document.querySelector("#form-servicio").addEventListener("submit", (evento) => {
  evento.preventDefault();
  intentar(() => {
    const mensaje = registrarServicio(sistema, {
      tipo: valor("#servicio-tipo"),
      identificador: valor("#servicio-id"),
      nombre: valor("#servicio-nombre"),
      tarifa: valor("#servicio-tarifa"),
      detalle: valor("#servicio-detalle"),
    });
    limpiar("#form-servicio");
    actualizarDetalle();
    return mensaje;
  });
});

document.querySelector("#form-reserva").addEventListener("submit", (evento) => {
  evento.preventDefault();
  intentar(() => {
    const mensaje = crearReserva(sistema, {
      identificador: valor("#reserva-id"),
      idCliente: valor("#reserva-cliente"),
      idServicio: valor("#reserva-servicio"),
      horas: valor("#reserva-horas"),
      impuesto: valor("#reserva-impuesto"),
      descuento: valor("#reserva-descuento"),
      extra: valor("#reserva-extra"),
    });
    limpiar("#form-reserva");
    return mensaje;
  });
});

function conReserva(accion) {
  intentar(() => accion(valor("#estado-id")));
}

document.querySelector("#btn-confirmar").addEventListener("click", () => {
  conReserva((id) => confirmarReserva(sistema, id));
});
document.querySelector("#btn-cancelar").addEventListener("click", () => {
  conReserva((id) => cancelarReserva(sistema, id));
});
document.querySelector("#btn-procesar").addEventListener("click", () => {
  conReserva((id) => procesarReserva(sistema, id));
});

document.querySelector("#cargar-ejemplo").addEventListener("click", () => {
  intentar(() => cargarEjemplo(sistema));
});
document.querySelector("#vaciar").addEventListener("click", () => {
  intentar(() => vaciar(sistema));
});

const etiquetas = {
  sala: "Capacidad de la sala",
  equipo: "Unidades en stock",
  asesoria: "Especialidad",
};

function actualizarDetalle() {
  const tipo = valor("#servicio-tipo");
  document.querySelector("#etiqueta-detalle").textContent = etiquetas[tipo];
}

document.querySelector("#servicio-tipo").addEventListener("change", actualizarDetalle);

pintar();
actualizarDetalle();
decir("Sesión nueva. Carga el ejemplo o registra el primer cliente.", false);
