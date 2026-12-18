# Pokédex

Aplicación web hecha con Next.js para consultar Pokémon ([PokéAPI](https://pokeapi.co/)) y gestionar tareas de entrenador con un usuario autenticado ([DummyJSON](https://dummyjson.com/)).

- Listado con paginación, tamaño de página, búsqueda por nombre o ID y filtro por tipo.
- Página de detalle de cada Pokémon (`/pokemon/25` o `/pokemon/pikachu`).
- Inicio y cierre de sesión.
- "Mis tareas": crear, editar, completar y eliminar.

## Requisitos

- Node.js 20.9 o superior, y npm.
- Conexión a internet (PokéAPI, DummyJSON y Google Fonts al compilar).
- Docker (solo si se ejecuta con contenedor).

## Instalación

```bash
npm ci
cp .env.example .env.local
```

El segundo paso es opcional: la app tiene esos mismos valores por defecto.

| Variable | Para qué sirve |
|---|---|
| `POKEAPI_BASE_URL` | URL de PokéAPI |
| `POKEAPI_BASE_URL` | URL de PokéAPI |
| `DUMMYJSON_BASE_URL` | URL de DummyJSON |
| `COOKIE_SECURE` | Con `false`, las cookies funcionan por HTTP en producción (ver abajo) |

## Desarrollo

```bash
npm run dev
```

Abrir http://localhost:3000

Revisión de código: `npm run lint`

## Build

```bash
npm run build
npm start
```

`npm start` muestra un aviso porque el proyecto usa `output: "standalone"` (pensado para Docker). La app funciona igual.

## Docker

Construir la imagen:

```bash
docker build -t pokedex .
```

Ejecutar:

```bash
docker run --rm -p 3000:3000 -e COOKIE_SECURE=false pokedex
```

Abrir http://localhost:3000

`COOKIE_SECURE=false` es necesario si se prueba con Safari: en producción las cookies llevan el flag `Secure` y Safari no las acepta en `http://localhost`. En un despliegue real con HTTPS no se debe usar.

## Usuario de prueba

DummyJSON publica usuarios de prueba en https://dummyjson.com/users. Por ejemplo:

- Usuario: `emilys`
- Contraseña: `emilyspass`

## Limitación conocida

DummyJSON no guarda los cambios de las tareas. La app los conserva en la memoria del servidor, así que se pierden al reiniciarlo. Más detalles en `decisiones_tecnicas.txt`.
