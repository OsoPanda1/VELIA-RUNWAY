# VELIA RUNWAY

**Plataforma editorial y profesional para talento independiente, moda y oportunidades de modelaje en México.**

VELIA RUNWAY reúne portafolios de modelos, perfiles profesionales y convocatorias de casting, diseño y pasarela. La identidad visual utiliza una dirección editorial de alto contraste con acentos champagne, platino y cobre.

## Estado actual

- **Portafolios:** perfiles de modelos con hasta cuatro fotos, video, nivel, especialidades y datos profesionales.
- **Directorio:** navegación por nivel de experiencia y selección local de perfiles (shortlist).
- **Oportunidades:** convocatorias clasificadas como casting, diseño y desfile; la base de datos debe seguir aplicando las reglas de autorización y elegibilidad.
- **Autenticación:** Supabase Auth; el flujo de registro, confirmación de correo y OAuth depende de la configuración del proyecto desplegado.
- **Multimedia:** carga al bucket `model-media`; el cliente valida formato y tamaño, pero las restricciones de seguridad deben aplicarse también en Supabase.
- **Pagos:** **no habilitados**. Los precios o planes no deben interpretarse como cobros activos hasta integrar y probar un proveedor.
- **Contratación:** la shortlist es local al navegador; no crea reservas, contratos ni notificaciones compartidas.
- **Pasarela editorial:** la página `/desfiles` presenta contenido visual editorial y dirige a las convocatorias reales; no anuncia eventos ficticios.

## Desarrollo

Requisitos: Bun 1.3.5 (versión usada en CI) y Node.js 22.

```sh
git clone https://github.com/OsoPanda1/VELIA-RUNWAY.git
cd VELIA-RUNWAY
bun install --frozen-lockfile
bun run dev
```

Comandos de calidad:

```sh
bun run test
bun run lint
bun run build
```

Configura las variables de entorno localmente a partir de `.env.example`. Nunca publiques claves privadas ni valores reales de secretos.

## Seguridad y liberación

Consulta:
- [Puertas de producción](docs/PRODUCTION-GATES.md)
- [Especificación de remediación de seguridad de base de datos](docs/DATABASE-SECURITY-REMEDIATION.md)

La rama de hardening no se considera lista para producción hasta que las políticas de Supabase se apliquen y prueben, y los jobs de test, lint y build finalicen correctamente. Los filtros de interfaz no sustituyen a RLS.

## Lovable

El repositorio sigue conectado al proyecto [VELIA RUNWAY en Lovable](https://lovable.dev/projects/c528cf1a-a6f7-4cc6-b5b3-125316043d5d). Los cambios versionados en la rama conectada pueden sincronizarse con el editor; las modificaciones del esquema de base de datos siguen el flujo gestionado descrito en `AGENTS.md`.
