# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Sesión 12 (17): carrito conectado al backend

- El carrito se carga desde `GET /api/cart` y se actualiza con `PUT /api/cart/:id` (cantidad absoluta).
- El contador suma unidades; el panel permite aumentar, disminuir y quitar productos y muestra el total.
- Se muestran mensajes de éxito y error, y avisos de últimas unidades cuando el stock es de 1 a 3. Los agotados no se pueden añadir.
- MongoDB conserva el carrito; localStorage solo conserva el identificador de invitado y los datos de sesión. El carrito de usuario y el de invitado son independientes.
- Para probar: iniciar MongoDB, backend y frontend según las instrucciones anteriores. Añadir un producto, abrir/cerrar el carrito, recargar, superar su stock y quitarlo. No se descuenta stock al añadir: no hay proceso de pago en esta sesión.
