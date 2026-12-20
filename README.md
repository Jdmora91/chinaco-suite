# Chinaco Suite

Demo operativo para **Chinaco-Son — Comida China y Pollo Crujiente**.

## Abrir el demo

```bash
npm install
npm run dev
```

Abra la dirección que muestra Vite (normalmente `http://localhost:5173`). En GitHub Codespaces, acepte la opción **Abrir en el navegador** cuando el puerto 5173 sea detectado.

## Perfiles disponibles

No se requieren contraseñas en esta etapa. La pantalla inicial permite elegir:

- **Administrador:** ventas, caja, inventario, compras, proveedores, gastos, inversión, reportes y equipo.
- **Ventas:** punto de venta, órdenes y caja. El cobro en efectivo calcula el vuelto y simula la impresión del tiquete.
- **Chef:** prioridades de cocina, inventario, recetas, costos, solicitudes y proveedores.

## Alcance

Este repositorio es un prototipo navegable con datos simulados. No procesa pagos, no emite facturas electrónicas, no sustituye la contabilidad formal y no debe utilizarse todavía para almacenar información sensible. La autenticación, base de datos, permisos reales, respaldos e integración fiscal pertenecen a una etapa posterior.

## Documentos

Los PDF de menú, recetario y guía de implementación se encuentran en `output/pdf/`. La identidad visual está en `output/brand/` y en `public/brand/` para el demo.
