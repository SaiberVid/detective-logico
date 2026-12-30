# Seguridad

## Avisar de un fallo

Si es un fallo de seguridad, no abras una issue pública: usa **Security → Report a vulnerability** en este repositorio. Para errores del juego, abre una issue normal.

## Cómo está protegido

- El juego es una sola página. No tiene servidor, cuentas, cookies ni claves, y no carga nada de otros sitios.
- La partida se guarda solo en el navegador de quien juega. Esos datos se validan al leerlos.
- Una política de seguridad (CSP) hace que solo se ejecute el código del juego, reconocido por su huella, y le impide conectarse a ningún sitio.
- La publicación solo se hace desde `main`, después de pasar las pruebas, y las acciones de GitHub van fijadas a una versión exacta.

## Al contribuir

- Nada de claves, datos personales ni recursos externos.
- Todo lo que escriba el jugador o venga guardado se valida antes de mostrarse.
- Antes de proponer un cambio: `npm test`, `npm run build` y `npm run test:navegador`.
