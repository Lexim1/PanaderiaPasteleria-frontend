# Panadería y Pastelería — Frontend

Interfaz del sistema multiempresarial: plantillas Thymeleaf, HTML, CSS y JavaScript.
Incluye administración de panaderías y pastelerías, caja, catálogo, inventario,
producción, pedidos y panel de distribución SUPERADMIN según los permisos.

Backend: [Lexim1/PanaderiaPasteleria](https://github.com/Lexim1/PanaderiaPasteleria).

## Integración

Este frontend se renderiza dentro de Spring Boot. No es una SPA independiente:
las plantillas requieren el contexto de Thymeleaf y la sesión/CSRF del backend.
No abrir los HTML directamente ni publicarlos como una web estática.

```powershell
.\mvnw.cmd install
```

Esto instala `com.panaderia:panaderia-frontend:0.0.1-SNAPSHOT` en Maven local.
Después compilar el backend con `mvnw.cmd install`: el JAR del backend incorpora
automáticamente estos recursos. En Linux usar `./mvnw install`.

## Organización

- `src/main/resources/templates`: páginas y fragmentos Thymeleaf.
- `src/main/resources/static/css`: estilos.
- `src/main/resources/static/js`: interacción del panel y consultas a la API.

Las solicitudes web usan rutas del mismo origen (`/gestion/api`, `/superadmin/api`)
y la protección CSRF del servidor. Los permisos y validaciones se comprueban en el backend.
No se incluyen claves ni configuración de base de datos en este repositorio.

## Interfaz actualizada

Navegación por áreas con búsqueda, registro de pedidos dividido en cliente, productos y avisos, resumen de importes, preferencias de contacto, formatos de comprobante A4/80 mm y panel separado del distribuidor. Mi cuenta ya no exige verificación de correo.
