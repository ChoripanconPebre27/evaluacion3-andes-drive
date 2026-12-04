# 🚙 AndesDrive — Rent a Car

Documentación técnica y funcional del sistema **AndesDrive**, desarrollado con **Spring Boot 4.0.2 + SQLite** (Backend) y **React + Vite + React-Bootstrap + Axios + Vitest** (Frontend).

---

## 1. 🎯 Definición del Proyecto
Sistema integral de administración de flota y arriendos vehiculares. Controla sucursales a nivel nacional, disponibilidad en línea de vehículos (disponibles vs. arrendados), habilitación de conductores con licencia vigente, generación de contratos de arriendo por días y cierre técnico mediante actas de inspección de devolución con cálculo de multas por atraso o daños.

---

## 2. 🗺️ Mapa del Sitio (Frontend React)
```text
🏠 AndesDrive (/)
├── 🏢 /sucursales                # Administración de oficinas y puntos de entrega (CRUD)
├── 🚗 /vehiculos                 # Control de flota vehicular (filtro por disponibilidad y sucursal)
├── 🪪 /clientes                  # Registro de conductores habilitados y licencias
├── 📄 /arriendos                 # Generación de contratos activos y bloqueo de vehículos
└── 🔍 /inspecciones              # Actas de devolución, cálculo de multas y liberación de flota
```

---

## 3. 🚀 Cómo Levantar y Probar el Repositorio

### ⚙️ Backend (Spring Boot — Puerto `8082`)
1. Clonar el repositorio e ingresar a la carpeta raíz del backend.
2. Ejecutar el servidor con Maven Wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
3. Verificar la creación automática de `andesdrive.db` con sucursales, flota inicial (un auto `DISPONIBLE` y otro `ARRENDADO`) y contrato activo precargado.
4. Abrir la documentación interactiva **Swagger UI**:
   * 🔗 `http://localhost:8082/swagger-ui/index.html`
5. **Prueba rápida de humo en Swagger:**
   * Ejecutar `GET /api/v1/vehiculos/disponibles` para listar solo la flota habilitada.
   * Intentar crear un `POST /api/v1/arriendos` usando el vehículo precargado en estado `ARRENDADO` para validar el rechazo `400 Bad Request`.

### 💻 Frontend (React + Vite — Puerto `5173`)
1. Ingresar a la carpeta del proyecto React e instalar dependencias:
   ```bash
   npm install
   ```
2. Verificar en `src/api/axiosConfig.js` que la URL base apunte a `http://localhost:8082/api/v1`.
3. Levantar el entorno de desarrollo:
   ```bash
   npm run dev
   ```
4. Ejecutar la suite de pruebas con **Vitest**:
   ```bash
   npm test
   ```

---

## 4. 📋 Casos de Uso Principales (50% Evaluación Código)
| Código | Caso de Uso | Flujo Principal y Regla de Negocio | Endpoints Involucrados |
| :--- | :--- | :--- | :--- |
| **CU-01** | 🏢 **Mantenedor de Sucursales** | Registrar y actualizar oficinas de entrega/recepción de vehículos. | `GET / POST / PUT / DELETE` `/api/v1/sucursales` |
| **CU-02** | 🚗 **Administración de Flota** | Incorporar vehículos vinculados a una sucursal y filtrar flota en estado `DISPONIBLE`. | `GET /api/v1/vehiculos/disponibles` <br> `POST /api/v1/vehiculos` |
| **CU-03** | 🪪 **Registro de Conductores** | Dar de alta clientes validando número de licencia de conducir, correo y teléfono. | `GET / POST / PUT / DELETE` `/api/v1/clientes` |
| **CU-04** | 📄 **Contrato de Arriendo** | Verificar que el vehículo esté `DISPONIBLE`, calcular `montoTotal` (`tarifaDiaria * diasArriendo`) y cambiar estado del vehículo a `ARRENDADO`. | `POST /api/v1/arriendos` |
| **CU-05** | 🔍 **Inspección de Devolución** | Registrar kilometraje final y observaciones; sumar `multaAtrasoODanos` al total del contrato, marcar arriendo como `FINALIZADO` y liberar vehículo a `DISPONIBLE`. | `POST /api/v1/inspecciones` |