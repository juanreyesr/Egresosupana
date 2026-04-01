# Egresosupana

Aplicación base para apoyo a procesos de egreso de estudiantes UPANA.

## Estado actual

- Botón de acceso a **Humanidades** con el primer módulo funcional (psicología).
- Botón de acceso a **Teología** con estado **Próximamente**.
- Vista de **Acceso Administrativo** inicial para futura gestión de funciones.
- Estructura lista para despliegue en Vercel y posterior integración con Supabase.

## Ejecutar en local

```bash
npm install
npm run dev
```

## Variables de entorno

Crea un archivo `.env` con:

```bash
VITE_GEMINI_API_KEY=tu_api_key
```

## Siguiente paso recomendado

- Integrar login con roles (admin/estudiante) usando Supabase Auth.
- Persistir respuestas, propuestas y estados de revisión en tablas de Supabase.
