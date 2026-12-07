# 🐾 PawVet Demo

Demo de un sistema de **agenda de citas para clínicas veterinarias**, con reserva online, horarios ocupados (estilo Google Calendar) y confirmación/cancelación por WhatsApp.

## Cómo ver la demo

- No requiere servidor ni instalación: abrir `index.html` en el navegador (doble clic o arrastrar a la ventana).
- Los datos se guardan en el `localStorage` del navegador (por eso cada navegador/incógnito es un mundo aparte).

## Funcionalidades de la demo

1. **Reservar** (flujo en 4 pasos):
   - Paso 1: elegir servicio (consulta, vacunación, desparasitación, grooming, etc.).
   - Paso 2: elegir fecha (próximos 21 días, deshabilitados si no hay disponibilidad).
   - Paso 3: elegir horario (slots deshabilitados si están ocupados).
   - Paso 4: datos (mascota, tipo, WhatsApp) → crea cita `pending`.
2. **Admin**: ver citas, cambiar estado (confirmar/completar/cancelar). Al confirmar o cancelar, simula el envío de WhatsApp al número de la cita.
3. **Cliente**: buscar citas por WhatsApp.

## Datos de la demo

- Negocio: ficticio (PawVet).
- Servicios: consulta general ($35/30min), vacunación ($25/20min), desparasitación ($30/20min), corte pelaje/uñas ($45/45min), grooming ($60/90min).
- Horario: 09:00–18:00, slots cada 15 min.

## Próximos pasos

- Conectar reservas reales y envío real de WhatsApp (API).
- Persistencia en servidor + base de datos.
- Multi-cliente por clínica.
