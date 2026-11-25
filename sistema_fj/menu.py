"""Menu de consola para usar el sistema. No agrega reglas nuevas de negocio."""

from .catalogo import Catalogo  # Listas de clientes y servicios.
from .cliente import Cliente  # Alta de cliente.
from .excepciones import ErrorSoftwareFJ, NoEncontradoError, ValidacionError  # Errores que el menu muestra.
from .gestor_reservas import GestorReservas  # Lista de reservas y cupo al confirmar.
from .registro import logger  # Solo para un fallo que no sea del negocio.
from .reserva import Reserva  # Crea la reserva pendiente.
from .servicios import AlquilerEquipo, AsesoriaEspecializada, ReservaSala  # El dato extra depende del tipo.
from .validaciones import texto  # La busqueda de reserva usa la misma regla de texto.


OPCIONES = (
    ("1", "Registrar cliente"),
    ("2", "Registrar sala"),
    ("3", "Registrar equipo"),
    ("4", "Registrar asesoria"),
    ("5", "Listar clientes"),
    ("6", "Listar servicios"),
    ("7", "Crear reserva"),
    ("8", "Confirmar reserva"),
    ("9", "Cancelar reserva"),
    ("10", "Procesar reserva"),
    ("11", "Listar reservas"),
    ("12", "Cargar ejemplo"),
    ("0", "Salir"),
)


def texto_menu():
    """Arma el texto del menu para imprimirlo o revisarlo en una prueba."""
    lineas = [
        "SOFTWARE FJ",
        "Los datos quedan en memoria. Al cerrar el programa se pierden.",
        "",
    ]
    for numero, nombre in OPCIONES:
        lineas.append(f"{numero}. {nombre}")
    return "\n".join(lineas)


def buscar_reserva(gestor, identificador):
    """Busca por la clave interna. El gestor no trae este metodo."""
    clave = texto(identificador, "Identificador")
    for reserva in gestor.listar_reservas():
        if reserva.identificador == clave:
            return reserva
    raise NoEncontradoError("No existe una reserva con ese identificador.")


def registrar_cliente(catalogo, identificador, nombre, correo, telefono):
    """Crea el cliente y lo deja en el catalogo."""
    cliente = Cliente(identificador, nombre, correo, telefono)
    catalogo.registrar_cliente(cliente)
    return cliente.describir()


def registrar_sala(catalogo, identificador, nombre, tarifa, capacidad):
    """Crea una sala. La capacidad es un entero."""
    sala = ReservaSala(identificador, nombre, tarifa, capacidad)
    catalogo.registrar_servicio(sala)
    return sala.describir()


def registrar_equipo(catalogo, identificador, nombre, tarifa, unidades):
    """Crea un alquiler de equipo. La tarifa es por unidad y por hora."""
    equipo = AlquilerEquipo(identificador, nombre, tarifa, unidades)
    catalogo.registrar_servicio(equipo)
    return equipo.describir()


def registrar_asesoria(catalogo, identificador, nombre, tarifa, especialidad):
    """Crea una asesoria. La especialidad es obligatoria."""
    asesoria = AsesoriaEspecializada(identificador, nombre, tarifa, especialidad)
    catalogo.registrar_servicio(asesoria)
    return asesoria.describir()


def listar_clientes(catalogo):
    """Devuelve un texto con los clientes, o un aviso si la lista esta vacia."""
    if not catalogo.clientes:
        return "No hay clientes."
    return "\n".join(cliente.describir() for cliente in catalogo.clientes)


def listar_servicios(catalogo):
    """Devuelve un texto con los servicios, o un aviso si la lista esta vacia."""
    if not catalogo.servicios:
        return "No hay servicios."
    return "\n".join(servicio.describir() for servicio in catalogo.servicios)


def listar_reservas(gestor):
    """Devuelve un texto con las reservas, o un aviso si no hay ninguna."""
    reservas = gestor.listar_reservas()
    if not reservas:
        return "No hay reservas."
    return "\n".join(reserva.describir() for reserva in reservas)


def crear_reserva(catalogo, gestor, identificador, id_cliente, id_servicio, duracion,
                  impuesto="", descuento="", extra=""):
    """Arma la reserva con los textos que escribio el usuario.

    impuesto, descuento y extra pueden ir vacios. En ese caso se usan los
    valores por defecto de Reserva: impuesto 0, descuento 0, y el parametro
    propio del servicio tambien por defecto.
    """
    cliente = catalogo.buscar_cliente(id_cliente)
    servicio = catalogo.buscar_servicio(id_servicio)
    datos = {}
    if impuesto != "":
        datos["impuesto"] = impuesto
    if descuento != "":
        datos["descuento"] = descuento
    if extra != "":
        if isinstance(servicio, ReservaSala):
            datos["personas"] = extra
        elif isinstance(servicio, AlquilerEquipo):
            datos["unidades"] = extra
        else:
            datos["tema"] = extra
    reserva = Reserva(identificador, cliente, servicio, duracion, **datos)
    gestor.agregar_reserva(reserva)
    return reserva.describir()


def confirmar_reserva(gestor, identificador):
    """Confirma usando el gestor, porque ahi se revisa el cupo."""
    reserva = buscar_reserva(gestor, identificador)
    gestor.confirmar(reserva)
    return reserva.describir()


def cancelar_reserva(gestor, identificador):
    """Cancela la reserva. Si estaba confirmada, el cupo queda libre."""
    reserva = buscar_reserva(gestor, identificador)
    reserva.cancelar()
    return reserva.describir()


def procesar_reserva(gestor, identificador):
    """Procesa una reserva que ya esta confirmada."""
    reserva = buscar_reserva(gestor, identificador)
    reserva.procesar()
    return reserva.describir()


def cargar_ejemplo(catalogo, gestor):
    """Carga datos ficticios solo si todavia no hay nada registrado."""
    if catalogo.clientes or catalogo.servicios or gestor.listar_reservas():
        raise ValidacionError("El ejemplo solo se carga cuando no hay datos.")
    registrar_cliente(catalogo, "C001", "Juan Perez", "juan@example.com", "3001234567")
    registrar_sala(catalogo, "S001", "Sala A", "50000", "10")
    registrar_equipo(catalogo, "E001", "Portatil", "10000", "3")
    registrar_asesoria(catalogo, "A001", "Asesoria Python", "80000", "Python")
    crear_reserva(catalogo, gestor, "R001", "C001", "S001", "2", "", "", "4")
    return "Ejemplo cargado: 1 cliente, 3 servicios y la reserva pendiente R001."


def pedir(mensaje):
    """Lee una linea y le quita espacios de los lados."""
    return input(mensaje).strip()


def main():
    """Repite el menu hasta que el usuario elige salir."""
    catalogo = Catalogo()
    gestor = GestorReservas()
    print(texto_menu())
    while True:
        opcion = pedir("\nOpcion: ")
        if opcion == "0":
            print("Programa cerrado. Los datos de esta sesion no se guardan.")
            break
        try:
            if opcion == "1":
                mensaje = registrar_cliente(
                    catalogo, pedir("Id: "), pedir("Nombre: "),
                    pedir("Correo: "), pedir("Telefono: "))
            elif opcion == "2":
                mensaje = registrar_sala(
                    catalogo, pedir("Id: "), pedir("Nombre: "),
                    pedir("Tarifa por hora: "), pedir("Capacidad: "))
            elif opcion == "3":
                mensaje = registrar_equipo(
                    catalogo, pedir("Id: "), pedir("Nombre: "),
                    pedir("Tarifa por unidad y hora: "), pedir("Unidades: "))
            elif opcion == "4":
                mensaje = registrar_asesoria(
                    catalogo, pedir("Id: "), pedir("Nombre: "),
                    pedir("Tarifa por hora: "), pedir("Especialidad: "))
            elif opcion == "5":
                mensaje = listar_clientes(catalogo)
            elif opcion == "6":
                mensaje = listar_servicios(catalogo)
            elif opcion == "7":
                print("Impuesto y descuento van de 0 a 1. Enter los deja en 0.")
                print("Dato extra: personas (sala), unidades (equipo) o tema (asesoria). Enter lo omite.")
                mensaje = crear_reserva(
                    catalogo, gestor,
                    pedir("Id de la reserva: "), pedir("Id del cliente: "),
                    pedir("Id del servicio: "), pedir("Horas: "),
                    pedir("Impuesto: "), pedir("Descuento: "), pedir("Dato extra: "))
            elif opcion == "8":
                mensaje = confirmar_reserva(gestor, pedir("Id de la reserva: "))
            elif opcion == "9":
                mensaje = cancelar_reserva(gestor, pedir("Id de la reserva: "))
            elif opcion == "10":
                mensaje = procesar_reserva(gestor, pedir("Id de la reserva: "))
            elif opcion == "11":
                mensaje = listar_reservas(gestor)
            elif opcion == "12":
                mensaje = cargar_ejemplo(catalogo, gestor)
            else:
                print("Opcion no valida.")
                print(texto_menu())
                continue
        except ErrorSoftwareFJ as error:
            print(f"No se pudo completar: {error}")
            continue
        except Exception:
            logger.exception("Error inesperado en el menu")
            print("Ocurrio un error no previsto. El programa sigue abierto.")
            continue
        print(mensaje)


if __name__ == "__main__":
    main()
