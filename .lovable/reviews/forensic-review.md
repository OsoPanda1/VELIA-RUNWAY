# Revisión forense acotada — Lumière

## Fase 1. Inventario y dependencias canónicas
No existe backend/src/server.js en el inventario de este proyecto; su ejecución es UNKNOWN / NOT VERIFIED. El sistema presente usa src/server.ts:50–65 → @tanstack/react-start/server-entry (15–18) → src/router.tsx → src/routeTree.gen.ts → páginas. src/start.ts:34–37 registra protección CSRF y adjunto de identidad. Las páginas usan el cliente generado de Cloud; las reglas persistentes están en drizzle/migrations/0000–0002. No se encontraron kernels, PQC, ledger ni federación en el inventario revisado. No se crearán implementaciones especulativas.

## Fase 2. Validación de ejecución
Observación previa: /, /auth y /castings responden 200 en Chromium; registro de compilación 2026-12-09T05:33:08Z: build OK. No bloqueadores sintácticos observados en esta cadena. Esto no demuestra todos los recorridos autenticados.

EVIDENCE:
File: src/routes/castings.tsx
Line: 34–38, 55–66, 80–82
Dependency chain: página → profiles/castings/casting_applications → políticas RLS
Observed behavior: una consulta fallida de perfil se interpreta como agencia; código depende de aserciones no nulas.
Confidence: 1.00 (estático; recorrido aún no validado)

EVIDENCE:
File: drizzle/migrations/0002_create_castings.sql
Line: 18–19, 33–34
Dependency chain: cliente autenticado → Data API → RLS de castings/postulaciones
Observed behavior: INSERT comprueba propietario, no tipo de cuenta ni convocatoria cerrada. Consulta de pg_policies confirma el mismo contrato en la base activa.
Confidence: 1.00

EVIDENCE:
File: src/components/site/SiteHeader.tsx
Line: 21
Dependency chain: Salir → auth.signOut → listener de raíz
Observed behavior: no cancela ni limpia consultas privadas antes de cerrar sesión.
Confidence: 1.00 (estático)

## Fase 3. Escenarios (sin elegir todavía)
A: mantener consultas y reforzar políticas/triggers + guardas de UI. Esfuerzo medio; riesgo bajo; alcance limitado a convocatorias, perfiles y sesión; compatibilidad aditiva; mantenibilidad alta; confianza 0.95.
B: sustituir todos los accesos por funciones servidor. Esfuerzo alto; riesgo medio; alcance amplio; requiere migrar consumidores; confianza 0.75.
C: sustituir autenticación y arquitectura completas. Esfuerzo alto; riesgo alto; alcance total; compatibilidad no garantizada; confianza 0.30. No ejecutar.
No hay evidencia de imports rotos en las páginas observadas; no inventar reparaciones.

## Fase 4. Simulación y observación
Éxito: SSR de páginas públicas, registro de rutas y dependencias resuelven (200 observado). Sesión → cliente → RLS es la frontera persistente. Fallo: solicitudes directas pueden eludir la elección de tipo de cuenta en UI. Cascada: clasificar perfil desconocido como agencia muestra acciones de publicación antes de resolver identidad. Sesiones y conectividad autenticadas pendientes de prueba.

## Fase 5. Raíces
P1: permiso de publicación/postulación solo basado en ownership. P1: caché privada retenida al salir. P2: perfil de empresa sin edición real. P2: ausencia de clasificación de convocatorias. No P0 observado. Autenticación conserva proveedor gestionado; no credenciales inventadas.

## Fase 6. Canonicalidad
Mantener Cloud como única identidad, RLS como autoridad persistente, TanStack como único router y Query como caché. Consolidar observación de sesión en raíz. No hay evidencia para cambiar núcleo, ledger o bus de eventos.

## Fase 7. Estrategia seleccionada
Escenario A por menor radio de impacto.
ANTES: ownership exclusivo en INSERT; DESPUÉS: ownership + tipo + publicación abierta + nivel requerido validado en la base. POR QUÉ: el cliente no es frontera de seguridad. RIESGO: intentos antes permitidos dejan de ser válidos. ALCANCE: convocatorias y postulaciones. VALIDACIÓN: usuarios de prueba, publicación, postulación y rechazo cruzado.
ANTES: signOut sin limpieza; DESPUÉS: cancelar, limpiar, signOut, navegar con replace. RIESGO bajo; ALCANCE: sesión/caché. VALIDACIÓN: salida y acceso posterior.
Cambios de datos aditivos; preservar filas y URLs existentes. Fotografías generadas son material editorial, nunca perfiles reales ni convocatorias ficticias.

## Fases 8–9
Resultados y puntuación se añadirán después de las pruebas; no declarar preparación de producción sin evidencia. Pagos, revisión humana, verificación de empresas y moderación no se dan por implementados.
