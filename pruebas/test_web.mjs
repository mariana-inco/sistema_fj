import assert from "node:assert/strict";
import test from "node:test";

import {
  ErrorFJ,
  cargarEjemplo,
  confirmarReserva,
  crearReserva,
  crearSistema,
  registrarCliente,
} from "../app.js";

test("el correo inválido no deja un cliente", () => {
  const sistema = crearSistema();
  assert.throws(
    () => registrarCliente(sistema, {
      identificador: "C1",
      nombre: "Ana",
      correo: "sin-arroba",
      telefono: "3001234567",
    }),
    ErrorFJ,
  );
  assert.equal(sistema.clientes.length, 0);
});

test("la segunda sala confirmada se rechaza y sigue pendiente", () => {
  const sistema = crearSistema();
  cargarEjemplo(sistema);
  confirmarReserva(sistema, "R001");
  crearReserva(sistema, {
    identificador: "R002",
    idCliente: "C001",
    idServicio: "S001",
    horas: "1",
    extra: "2",
  });
  assert.throws(() => confirmarReserva(sistema, "R002"), /reserva confirmada/);
  assert.equal(sistema.reservas.find((r) => r.identificador === "R002").estado, "PENDIENTE");
});

test("el ejemplo cobra la sala por hora y no por persona", () => {
  const sistema = crearSistema();
  cargarEjemplo(sistema);
  const reserva = sistema.reservas[0];
  assert.equal(reserva.costo, "100000.00");
  assert.equal(reserva.personas, 4);
});

test("el ejemplo no se carga dos veces", () => {
  const sistema = crearSistema();
  cargarEjemplo(sistema);
  assert.throws(() => cargarEjemplo(sistema), /no hay datos/);
});
