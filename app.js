/** Reglas de Software FJ en el navegador. Los datos no salen de esta página. */

export class ErrorFJ extends Error {}

const TOPE = 200;

export function crearSistema() {
  return { clientes: [], servicios: [], reservas: [] };
}

function texto(valor, campo, maximo) {
  if (typeof valor !== "string") {
    throw new ErrorFJ(`${campo}: debe ser un texto.`);
  }
  const limpio = valor.trim();
  if (!limpio || /[\u0000-\u001F\u007F]/.test(limpio)) {
    throw new ErrorFJ(`${campo}: debe ser un texto no vacío.`);
  }
  if (limpio.length > maximo) {
    throw new ErrorFJ(`${campo}: máximo ${maximo} caracteres.`);
  }
  return limpio;
}

function numero(valor, campo, minimo, incluirMinimo, maximo) {
  const textoValor = typeof valor === "number" ? String(valor) : valor;
  if (typeof textoValor !== "string" || !textoValor.trim()) {
    throw new ErrorFJ(`${campo}: debe ser un número.`);
  }
  if (!/^[0-9]+(\.[0-9]+)?$/.test(textoValor.trim())) {
    throw new ErrorFJ(`${campo}: debe ser un número.`);
  }
  const resultado = Number(textoValor.trim());
  if (!Number.isFinite(resultado)) {
    throw new ErrorFJ(`${campo}: debe ser finito.`);
  }
  if (resultado < minimo || (resultado === minimo && !incluirMinimo)) {
    const comparador = incluirMinimo ? "mayor o igual que" : "mayor que";
    throw new ErrorFJ(`${campo}: debe ser ${comparador} ${minimo}.`);
  }
  if (maximo !== undefined && resultado > maximo) {
    throw new ErrorFJ(`${campo}: no puede superar ${maximo}.`);
  }
  return resultado;
}

function entero(valor, campo, maximo) {
  const resultado = numero(valor, campo, 0, false, maximo);
  if (!Number.isInteger(resultado)) {
    throw new ErrorFJ(`${campo}: debe ser un número entero.`);
  }
  return resultado;
}

function tasa(valor, campo) {
  if (valor === undefined || valor === null || String(valor).trim() === "") {
    return 0;
  }
  return numero(valor, campo, 0, true, 1);
}

function dinero(tarifa, horas, cantidad, impuesto, descuento) {
  const total = tarifa * horas * cantidad * (1 - descuento) * (1 + impuesto);
  const centavos = Math.floor(Math.abs(total) * 100 + 0.5);
  return (centavos / 100).toFixed(2);
}

function sinRepetir(lista, identificador, nombre) {
  if (lista.some((item) => item.identificador === identificador)) {
    throw new ErrorFJ(`El identificador ya está registrado en ${nombre}.`);
  }
  if (lista.length >= TOPE) {
    throw new ErrorFJ(`Esta sesión ya tiene ${TOPE} registros de ${nombre}.`);
  }
}

export function registrarCliente(sistema, datos) {
  const cliente = {
    identificador: texto(datos.identificador, "Identificador", 40),
    nombre: texto(datos.nombre, "Nombre", 100),
    correo: texto(datos.correo, "Correo", 254),
    telefono: texto(datos.telefono, "Teléfono", 16),
  };
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(cliente.correo)) {
    throw new ErrorFJ("Correo: formato inválido.");
  }
  if (!/^\+?[0-9]{7,15}$/.test(cliente.telefono)) {
    throw new ErrorFJ("Teléfono: use de 7 a 15 dígitos, con + inicial opcional.");
  }
  sinRepetir(sistema.clientes, cliente.identificador, "clientes");
  sistema.clientes.push(cliente);
  return `Cliente ${cliente.identificador}: ${cliente.nombre}`;
}

export function registrarServicio(sistema, datos) {
  const tipo = datos.tipo;
  if (tipo !== "sala" && tipo !== "equipo" && tipo !== "asesoria") {
    throw new ErrorFJ("Tipo de servicio no admitido.");
  }
  const servicio = {
    tipo,
    identificador: texto(datos.identificador, "Identificador", 40),
    nombre: texto(datos.nombre, "Nombre del servicio", 100),
    tarifa: numero(datos.tarifa, "Tarifa por hora", 0, false, 1000000000),
  };
  if (tipo === "sala") {
    servicio.capacidad = entero(datos.detalle, "Capacidad", 10000);
  } else if (tipo === "equipo") {
    servicio.unidades = entero(datos.detalle, "Unidades disponibles", 10000);
  } else {
    servicio.especialidad = texto(datos.detalle, "Especialidad", 100);
  }
  sinRepetir(sistema.servicios, servicio.identificador, "servicios");
  sistema.servicios.push(servicio);
  return describirServicio(servicio);
}

export function describirServicio(servicio) {
  if (servicio.tipo === "sala") {
    return `Sala ${servicio.nombre}: capacidad ${servicio.capacidad}, tarifa/hora ${servicio.tarifa}`;
  }
  if (servicio.tipo === "equipo") {
    return `Equipo ${servicio.nombre}: unidades ${servicio.unidades}, tarifa/unidad/hora ${servicio.tarifa}`;
  }
  return `Asesoría ${servicio.nombre}: área ${servicio.especialidad}, tarifa/hora ${servicio.tarifa}`;
}

function buscar(lista, identificador, campo, mensaje) {
  const clave = texto(identificador, campo, 40);
  const encontrado = lista.find((item) => item.identificador === clave);
  if (!encontrado) {
    throw new ErrorFJ(mensaje);
  }
  return encontrado;
}

export function crearReserva(sistema, datos) {
  const cliente = buscar(sistema.clientes, datos.idCliente, "Cliente", "No existe ese cliente.");
  const servicio = buscar(sistema.servicios, datos.idServicio, "Servicio", "No existe ese servicio.");
  const horas = numero(datos.horas, "Duración", 0, false, 10000);
  const impuesto = tasa(datos.impuesto, "Impuesto");
  const descuento = tasa(datos.descuento, "Descuento");
  const extra = datos.extra === undefined || datos.extra === null ? "" : String(datos.extra).trim();
  const reserva = {
    identificador: texto(datos.identificador, "Identificador", 40),
    cliente: cliente.identificador,
    servicio: servicio.identificador,
    horas,
    estado: "PENDIENTE",
  };
  if (servicio.tipo === "sala") {
    reserva.personas = extra === "" ? 1 : entero(extra, "Personas", 10000);
    if (reserva.personas > servicio.capacidad) {
      throw new ErrorFJ("Personas: se supera la capacidad de la sala.");
    }
    reserva.costo = dinero(servicio.tarifa, horas, 1, impuesto, descuento);
  } else if (servicio.tipo === "equipo") {
    reserva.unidades = extra === "" ? 1 : entero(extra, "Unidades solicitadas", 10000);
    if (reserva.unidades > servicio.unidades) {
      throw new ErrorFJ("Unidades: se supera la cantidad disponible.");
    }
    reserva.costo = dinero(servicio.tarifa, horas, reserva.unidades, impuesto, descuento);
  } else {
    reserva.tema = extra === "" ? servicio.especialidad : texto(extra, "Tema", 120);
    reserva.costo = dinero(servicio.tarifa, horas, 1, impuesto, descuento);
  }
  sinRepetir(sistema.reservas, reserva.identificador, "reservas");
  sistema.reservas.push(reserva);
  return describirReserva(reserva);
}

export function describirReserva(reserva) {
  return `Reserva ${reserva.identificador}: cliente ${reserva.cliente}, servicio ${reserva.servicio}, ${reserva.horas} h, costo ${reserva.costo}, ${reserva.estado}`;
}

function exigirCupo(sistema, reserva) {
  const servicio = sistema.servicios.find((item) => item.identificador === reserva.servicio);
  const activas = sistema.reservas.filter(
    (otra) => otra !== reserva && otra.estado === "CONFIRMADA" && otra.servicio === reserva.servicio,
  );
  if (reserva.unidades !== undefined) {
    const ocupadas = activas.reduce((suma, otra) => suma + otra.unidades, 0);
    if (ocupadas + reserva.unidades > servicio.unidades) {
      throw new ErrorFJ("Unidades: no hay stock suficiente para otra reserva confirmada.");
    }
  } else if (activas.length > 0) {
    throw new ErrorFJ("El servicio ya tiene una reserva confirmada.");
  }
}

export function confirmarReserva(sistema, identificador) {
  const reserva = buscar(sistema.reservas, identificador, "Identificador", "No existe una reserva con ese identificador.");
  if (reserva.estado !== "PENDIENTE") {
    throw new ErrorFJ(`No se puede confirmar una reserva en estado ${reserva.estado}.`);
  }
  exigirCupo(sistema, reserva);
  reserva.estado = "CONFIRMADA";
  return describirReserva(reserva);
}

export function cancelarReserva(sistema, identificador) {
  const reserva = buscar(sistema.reservas, identificador, "Identificador", "No existe una reserva con ese identificador.");
  if (reserva.estado === "PROCESADA") {
    throw new ErrorFJ("No se puede cancelar una reserva ya procesada.");
  }
  if (reserva.estado === "CANCELADA") {
    throw new ErrorFJ("No se puede cancelar una reserva ya cancelada.");
  }
  reserva.estado = "CANCELADA";
  return describirReserva(reserva);
}

export function procesarReserva(sistema, identificador) {
  const reserva = buscar(sistema.reservas, identificador, "Identificador", "No existe una reserva con ese identificador.");
  if (reserva.estado !== "CONFIRMADA") {
    throw new ErrorFJ("Solo las reservas confirmadas pueden procesarse.");
  }
  reserva.estado = "PROCESADA";
  return describirReserva(reserva);
}

export function cargarEjemplo(sistema) {
  if (sistema.clientes.length || sistema.servicios.length || sistema.reservas.length) {
    throw new ErrorFJ("El ejemplo solo se carga cuando no hay datos.");
  }
  registrarCliente(sistema, {
    identificador: "C001",
    nombre: "Juan Perez",
    correo: "juan@example.com",
    telefono: "3001234567",
  });
  registrarServicio(sistema, {
    tipo: "sala",
    identificador: "S001",
    nombre: "Sala A",
    tarifa: "50000",
    detalle: "10",
  });
  registrarServicio(sistema, {
    tipo: "equipo",
    identificador: "E001",
    nombre: "Portatil",
    tarifa: "10000",
    detalle: "3",
  });
  registrarServicio(sistema, {
    tipo: "asesoria",
    identificador: "A001",
    nombre: "Asesoria Python",
    tarifa: "80000",
    detalle: "Python",
  });
  crearReserva(sistema, {
    identificador: "R001",
    idCliente: "C001",
    idServicio: "S001",
    horas: "2",
    impuesto: "",
    descuento: "",
    extra: "4",
  });
  return "Ejemplo cargado: 1 cliente, 3 servicios y la reserva pendiente R001.";
}

export function vaciar(sistema) {
  sistema.clientes.length = 0;
  sistema.servicios.length = 0;
  sistema.reservas.length = 0;
  return "Sesión vacía. Los datos de ejemplo también se borraron.";
}
