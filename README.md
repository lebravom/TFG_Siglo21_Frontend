# TFG_Siglo21_Frontend
Repo para el frontend desarrollado en Angular y Typescript.

# Frontend Mediciones

Aplicación web desarrollada en **Angular** para la visualización, validación y gestión del ciclo de vida de los reportes técnicos laboratorios. 

El frontend está diseñado con una arquitectura moderna basada en **Signals** para la reactividad, **Angular Material** para la interfaz de usuario, y un sistema estricto de control de acceso basado en roles (RBAC).

## 🚀 Tecnologías y Arquitectura

* **Framework:** Angular 
* **UI Kit:** Angular Material UI (con paletas personalizadas)
* **Gestión de Estado:** `AppStore` centralizado basado en Signals.
* **Formularios:** Reactive Forms (Typed Forms y FormArrays dinámicos).
* **Despliegue:** Docker Multi-stage build (Node.js + Nginx).

---

## ✨ Características Principales

### 1. Dashboard de Gestión
* Visualización en tabla interactiva de todas las mediciones procesadas.
* Acciones rápidas para editar cabecera, modificar variables, validar, aprobar y eliminar registros.
* Feedback visual inmediato mediante `MatSnackBar` tras cada operación.

### 2. Control de Acceso Basado en Roles (RBAC)
La interfaz se adapta dinámicamente según el rol del usuario autenticado, protegiendo las acciones críticas:
* **Invitado:** Solo lectura. No puede editar, validar, aprobar ni eliminar.
* **Analista:** Puede editar datos y **Validar** mediciones que estén en estado de borrador.
* **Supervisor:** Puede editar datos, eliminar y **Aprobar** mediciones previamente validadas.
* **Administrador:** Acceso total a todas las operaciones, saltando restricciones de rol (pero respetando la lógica de negocio).

### 3. Ciclo de Vida y Bloqueos de Estado
* Sistema de protección de datos: Una vez que una medición adquiere una `fecha_validacion` o `fecha_aprobacion`, los formularios de edición de cabecera y variables se desactivan automáticamente, pasando a modo de solo lectura para preservar la integridad de las operaciones y representar correctamente las historias de usuario.

### 4. Edición Dinámica de Variables
* Interfaz modal para la gestión de variables.
* Formularios dinámicos mediante `FormArray` que permiten agregar o eliminar filas en tiempo real.
* Seguimiento optimizado en el DOM evitando la destrucción visual de filas al eliminar elementos intermedios.

---

## 🐳 Despliegue con Docker

El proyecto incluye un `Dockerfile` optimizado que compila la aplicación y la sirve utilizando **Nginx** como servidor web estático, configurado para manejar el enrutamiento de la SPA.

### 1. Construir la imagen

Sitúate en la raíz del proyecto y ejecuta:

```bash
docker build -t frontend-mediciones .
```

### 2. Ejecutar el contenedor

Para levantar la aplicación y exponerla en el puerto `4200` (o el puerto que prefieras), ejecuta:

```bash
docker run -d -p 4200:80 --name app-frontend-mediciones frontend-mediciones
```

* La aplicación estará disponible en `http://localhost:4200`.

---

## 💻 Desarrollo Local

Para ejecutar el proyecto en modo desarrollo con recarga en caliente:

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Iniciar el servidor de desarrollo:**
   ```bash
   npm start
   # o bien: ng serve
   ```

3. Navega a `http://localhost:4200/`. La aplicación se recargará automáticamente si cambias cualquiera de los archivos fuente.


