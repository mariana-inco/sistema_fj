"""Pruebas del menu. No abren la consola: llaman las mismas funciones."""

import unittest

from sistema_fj.catalogo import Catalogo
from sistema_fj.excepciones import ReservaError, ValidacionError
from sistema_fj.gestor_reservas import GestorReservas
from sistema_fj.menu import (
    cargar_ejemplo,
    confirmar_reserva,
    crear_reserva,
    listar_clientes,
    listar_reservas,
    registrar_cliente,
    texto_menu,
)


class PruebasMenu(unittest.TestCase):
    """El menu usa el catalogo y el gestor. Un rechazo no debe dejar datos a medias."""

    def setUp(self):
        self.catalogo = Catalogo()
        self.gestor = GestorReservas()

    def test_menu_muestra_salir_y_el_ejemplo(self):
        texto = texto_menu()
        self.assertIn("0. Salir", texto)
        self.assertIn("12. Cargar ejemplo", texto)

    def test_lista_vacia(self):
        self.assertEqual(listar_clientes(self.catalogo), "No hay clientes.")
        self.assertEqual(listar_reservas(self.gestor), "No hay reservas.")

    def test_cliente_invalido_no_queda_registrado(self):
        with self.assertRaises(ValidacionError):
            registrar_cliente(self.catalogo, "C1", "Ana", "sin-arroba", "3001234567")
        self.assertEqual(len(self.catalogo.clientes), 0)

    def test_ejemplo_reserva_y_segunda_sala(self):
        cargar_ejemplo(self.catalogo, self.gestor)
        self.assertIn("PENDIENTE", listar_reservas(self.gestor))
        confirmar_reserva(self.gestor, "R001")
        self.assertIn("CONFIRMADA", listar_reservas(self.gestor))
        crear_reserva(self.catalogo, self.gestor, "R002", "C001", "S001", "1", "", "", "2")
        with self.assertRaises(ReservaError):
            confirmar_reserva(self.gestor, "R002")
        self.assertIn("R002", listar_reservas(self.gestor))
        reserva_dos = [r for r in self.gestor.listar_reservas() if r.identificador == "R002"][0]
        self.assertEqual(reserva_dos.estado, "PENDIENTE")

    def test_ejemplo_no_se_carga_dos_veces(self):
        cargar_ejemplo(self.catalogo, self.gestor)
        with self.assertRaises(ValidacionError):
            cargar_ejemplo(self.catalogo, self.gestor)
        self.assertEqual(len(self.catalogo.clientes), 1)


if __name__ == "__main__":
    unittest.main()
