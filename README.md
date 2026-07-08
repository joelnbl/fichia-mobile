# Fichia Mobile

Aplicación móvil hecha con Expo + React Native para gestionar fichajes de jornada, visualizar el historial y consultar el resumen diario de trabajo.

## Qué incluye

- Registro e inicio de sesión de usuarios con Supabase Auth.
- Gestión de jornadas por día con tramos de entrada/salida.
- Historial semanal y mensual de jornadas registradas.
- Arquitectura orientada a hexágonos con separación entre:
  - dominio: entidades, casos de uso y reglas de negocio
  - aplicación: stores y coordinación de casos de uso
  - infraestructura: adaptadores para Supabase y almacenamiento
  - presentación: pantallas y componentes UI

## Estructura del proyecto

- app/: rutas y layouts de Expo Router
- application/: stores Zustand para auth y time sessions
- domain/: modelos, esquemas y casos de uso del negocio
- infrastructure/: adaptadores para autenticación, almacenamiento y Supabase
- presentation/: pantallas y vistas de la interfaz

## Requisitos

- Node.js 20+
- Expo CLI
- Cuenta de Supabase con las variables de entorno necesarias

## Variables de entorno

Crea un archivo .env o configura las variables de Expo con:

```bash
EXPO_PUBLIC_SUPABASE_URL=tu-url-de-supabase
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-clave-publica
```

## Instalación

```bash
npm install
```

## Ejecutar la app

```bash
npx expo start
```

Luego puedes abrirla en:

- iOS Simulator
- Android Emulator
- Expo Go
- navegador web

## Flujo principal

1. El usuario inicia sesión o se registra.
2. La app carga la sesión desde Supabase y la mantiene en el store de autenticación.
3. Desde la pantalla principal se gestiona la jornada del día.
4. El historial permite editar o eliminar jornadas anteriores.

## Desarrollo

Este proyecto está pensado para evolucionar sin acoplar la UI a la infraestructura. Si añades nuevas funcionalidades, procura mantener la lógica de negocio en domain y encapsular accesos externos en infrastructure.
