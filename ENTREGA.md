# Notas para el documento de entrega

Curso: Programación, código 213023.
Proyecto: Software FJ, gestión de clientes, servicios y reservas.
Fase: 5, entrega del proyecto.

Nombres:
Códigos:
Grupo:
Fecha:

Estas notas describen el programa que está en el repositorio. La introducción,
las conclusiones y la portada del PDF las escribe el grupo, con lo que cada
quien pueda explicar.

## Qué hace el programa

Software FJ ofrece tres servicios: reserva de sala, alquiler de equipo y
asesoría. El usuario registra clientes y servicios, crea una reserva y luego
puede confirmarla, cancelarla o procesarla.

La reserva nace en estado PENDIENTE. Confirmar la pasa a CONFIRMADA y ocupa el
servicio. Procesar solo se permite si ya está confirmada, y la pasa a
PROCESADA. Cancelar se permite en pendiente o confirmada. Una reserva procesada
no se cancela, y cancelar otra vez una reserva cancelada también se rechaza.

El costo se calcula al crear la reserva y no cambia después:

```text
tarifa por hora x horas x cantidad x (1 - descuento) x (1 + impuesto)
```

La cantidad vale 1, salvo en los equipos. El resultado se redondea a dos
decimales. Las personas de una sala no cambian el precio; sí se revisa que no
pasen la capacidad.

No hay base de datos. Clientes, servicios y reservas están en listas. El
archivo de log no guarda el negocio: guarda el evento o el error, con la clave
interna, sin correo ni teléfono.

## Cómo se probó

Desde la carpeta del proyecto:

```bash
python3 -m unittest discover -s pruebas -v
```

La última ejecución de estas notas terminó con 39 pruebas correctas: las de
clientes y servicios, las de reservas y cinco del menú. El menú también se
puede recorrer con la opción 12 y, después, confirmar la reserva R001.

## Qué revisar antes de subir el PDF

- Poner los nombres de quienes sí participaron.
- Pegar el enlace público del repositorio y comprobar que abre sin iniciar sesión.
- Escribir las conclusiones después de correr el menú, no copiar este archivo tal cual.
- Si la guía pide un punto que aquí no está, por ejemplo un video o una captura,
  ese punto lo prepara el grupo. La guía en PDF no venía adjunta en el proyecto.
