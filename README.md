# Software FJ — Fase 5, entrega

Programa de consola para la empresa ficticia Software FJ. Registra clientes,
salas, equipos, asesorías y reservas. No usa base de datos: todo queda en
listas mientras el programa está abierto. Al salir, esos datos se pierden.
El archivo `registros/sistema_fj.log` solo guarda eventos y errores.

El cálculo, las validaciones y los estados de la reserva vienen de la Fase 4.
Esta entrega agrega el menú para usar el sistema sin correr una simulación.

## Página web

`index.html` es la misma operación en el navegador: clientes, servicios y
reservas. Los datos se quedan en la pestaña. Para verla en esta máquina:

```bash
python3 -m http.server 43123 --bind 127.0.0.1
```

Abra `http://127.0.0.1:43123`. El botón **Cargar ejemplo** deja el cliente
C001, tres servicios y la reserva pendiente R001.

La consola de Python sigue disponible y no comparte datos con la página.

## Qué se necesita

Python 3. No hay que instalar paquetes.

## Cómo abrirlo

En la carpeta del proyecto:

```bash
python3 -m sistema_fj.menu
```

En Windows puede usarse `py` en lugar de `python3`.

La opción 12 carga un ejemplo: el cliente C001, la sala S001, el equipo E001,
la asesoría A001 y la reserva pendiente R001. Sirve para probar sin digitar
todo. Solo funciona si todavía no hay datos.

Para crear una reserva a mano hacen falta el id del cliente y el id del
servicio, ya registrados. El dato extra depende del servicio:

- sala: número de personas
- equipo: número de unidades
- asesoría: tema

Si el impuesto, el descuento o el dato extra se dejan vacíos, el programa usa
el valor por defecto. El impuesto y el descuento van de 0 a 1. Por ejemplo,
0.19 es el 19 %.

Una sala o una asesoría solo admite una reserva confirmada a la vez. En un
equipo, la suma de unidades confirmadas no puede pasar el stock. Cancelar o
procesar libera ese cupo.

## Otras formas de ejecutarlo

```bash
python3 -m sistema_fj.demo_base
python3 -m sistema_fj.demo_integrada
python3 -m unittest discover -s pruebas -v
```

`demo_base` recorre clientes y servicios. `demo_integrada` recorre 15
operaciones de reservas, con aciertos y rechazos. Las pruebas revisan esas
reglas y también el menú, sin pedir datos por teclado.

## Dónde está cada cosa

- `sistema_fj/menu.py`: opciones de la consola.
- `sistema_fj/cliente.py`, `servicios.py`, `reserva.py`: las clases.
- `sistema_fj/catalogo.py` y `gestor_reservas.py`: las listas.
- `sistema_fj/excepciones.py`: errores del negocio. El menú los muestra y sigue.
- `pruebas/`: pruebas con `unittest`.
- `ENTREGA.md`: notas cortas para armar el documento del curso. Los nombres del
  grupo y las conclusiones van escritos por quienes presentan.
