# 📋 ARQUITECTURA FUNCIONAL - SISTEMA DE REGISTRO DE VENTAS

> **Versión:** 1.0  
> **Fecha:** 10 de enero de 2026  
> **Tipo:** Aplicación Web Administrativa de Ventas

---

## 🎯 1. RESUMEN EJECUTIVO

### 1.1 Propósito del Sistema
Sistema web para registrar, validar y controlar ventas mensuales con dos roles diferenciados: **Administrador** y **Vendedor**.

### 1.2 Características Clave
- ✅ Registro de ventas con comprobantes fotográficos
- ✅ Control de estado (Pendiente/Visto)
- ✅ Filtrado y búsqueda avanzada
- ✅ Exportación mensual a Excel
- ✅ Acciones rápidas (llamada, email, copiar)
- ✅ Gestión de permisos por rol

---

## 👥 2. ROLES Y PERMISOS

### 2.1 Matriz de Permisos

| FUNCIONALIDAD | VENDEDOR | ADMINISTRADOR |
|---------------|----------|---------------|
| Ver propias ventas | ✅ | ✅ |
| Ver todas las ventas | ❌ | ✅ |
| Registrar nueva venta | ✅ | ✅ |
| Editar venta | ❌ | ❌ |
| Eliminar venta | ❌ | ❌ |
| Marcar como "Visto" | ❌ | ✅ |
| Ver comprobante JPG | ✅ | ✅ |
| Descargar Excel mensual | ❌ | ✅ |
| Filtrar por vendedor | ❌ | ✅ |
| Filtrar por fecha/mes | ✅ | ✅ |
| Filtrar por estado | ✅ | ✅ |
| Usar acciones rápidas | ✅ | ✅ |

### 2.2 Definición de Roles

#### 🔵 ROL: VENDEDOR
**ID de Identificación:** Obligatorio  
**Ámbito de Datos:** Solo sus propias ventas

**Capacidades:**
1. Registrar ventas con todos los datos requeridos
2. Visualizar listado de sus ventas
3. Ver detalle completo de cada venta
4. Filtrar por fecha y estado (solo sus ventas)
5. Usar acciones rápidas (llamar, email, copiar dirección)
6. Ver comprobantes JPG subidos

**Restricciones:**
- No puede modificar ventas registradas
- No puede eliminar ventas
- No puede cambiar estados
- No puede ver ventas de otros vendedores
- No puede descargar Excel

#### 🔴 ROL: ADMINISTRADOR
**ID de Identificación:** No requiere  
**Ámbito de Datos:** Todas las ventas del sistema

**Capacidades:**
1. Ver todas las ventas de todos los vendedores
2. Registrar ventas (opcional)
3. Validar ventas (marcar como "Visto")
4. Filtrar por: vendedor, fecha, estado, mes
5. Descargar Excel mensual (individual o general)
6. Ver comprobantes JPG de cualquier venta
7. Usar acciones rápidas en cualquier venta

**Restricciones:**
- No puede modificar datos de ventas (solo estado)
- No puede eliminar ventas

---

## 📊 3. MODELO DE DATOS

### 3.1 Estructura de una Venta

```json
{
  "id": "string (UUID o autoincremental)",
  "vendedor": {
    "id": "string",
    "nombre": "string"
  },
  "producto": "string",
  "valor": "number (decimal)",
  "estado": "PENDIENTE | VISTO",
  "cliente": {
    "nombre": "string",
    "direccion": "string",
    "telefono": "string",
    "correo": "string (email)"
  },
  "fecha": "datetime (ISO 8601)",
  "tipo": "CLIENTE | R",
  "comprobante": {
    "url": "string",
    "nombre": "string",
    "tipo": "image/jpeg"
  },
  "observacion": "string (opcional)",
  "fechaCreacion": "datetime",
  "fechaValidacion": "datetime (nullable)"
}
```

### 3.2 Estados de Venta

| ESTADO | DESCRIPCIÓN | COLOR SUGERIDO | ACCIÓN |
|--------|-------------|----------------|--------|
| `PENDIENTE` | Venta registrada, no validada | 🟡 Amarillo | Estado inicial |
| `VISTO` | Venta validada por admin | 🟢 Verde | Solo admin |

### 3.3 Tipos de Venta

| TIPO | DESCRIPCIÓN |
|------|-------------|
| `CLIENTE` | Venta directa a cliente |
| `R` | Venta de tipo R (según negocio) |

### 3.4 Validaciones de Datos

#### Campos Obligatorios:
- ✅ Vendedor (ID y nombre)
- ✅ Producto
- ✅ Valor (mayor a 0)
- ✅ Cliente (nombre, dirección, teléfono, correo)
- ✅ Fecha
- ✅ Tipo (CLIENTE o R)
- ✅ Comprobante JPG

#### Formatos:
- **Teléfono:** Numérico, mínimo 7 dígitos
- **Correo:** Formato email válido
- **Valor:** Decimal, dos decimales
- **Comprobante:** Solo JPG/JPEG, máx 5MB
- **Fecha:** Formato ISO o DD/MM/YYYY

---

## 🔄 4. FLUJOS DE NAVEGACIÓN

### 4.1 Flujo Inicial de la Aplicación

```
┌─────────────────────┐
│  Pantalla de        │
│  Bienvenida         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Selección de Rol   │
│  ┌───────────────┐  │
│  │ Administrador │  │
│  │   Vendedor    │  │
│  └───────────────┘  │
└──────────┬──────────┘
           │
           ├───────────────────┐
           │                   │
           ▼                   ▼
    ┌──────────────┐    ┌────────────────┐
    │ Si Vendedor: │    │ Si Admin:      │
    │ Seleccionar  │    │ Ingreso        │
    │ ID Vendedor  │    │ Directo        │
    └──────┬───────┘    └────────┬───────┘
           │                     │
           └──────────┬──────────┘
                      │
                      ▼
           ┌────────────────────┐
           │  Vista Principal   │
           │  según Rol         │
           └────────────────────┘
```

### 4.2 Flujo del Vendedor

```
┌─────────────────────────────────────────┐
│ DASHBOARD VENDEDOR                      │
│                                         │
│ [Registrar Nueva Venta] [Filtros]      │
│                                         │
│ Lista de Ventas (solo propias)          │
│ ┌─────────────────────────────────┐   │
│ │ Venta #1 - Pendiente            │   │
│ │ Venta #2 - Visto                │   │
│ └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
         │                    │
         │                    │
    [Clic Venta]         [Registrar]
         │                    │
         ▼                    ▼
┌──────────────────┐  ┌──────────────────┐
│ Detalle de Venta │  │ Formulario       │
│                  │  │ Nueva Venta      │
│ [Ver Comprobante]│  │                  │
│ [Llamar]         │  │ - Datos Cliente  │
│ [Email]          │  │ - Producto/Valor │
│ [Copiar Dir]     │  │ - Tipo           │
│                  │  │ - Subir JPG      │
└──────────────────┘  └──────────────────┘
```

### 4.3 Flujo del Administrador

```
┌─────────────────────────────────────────────────┐
│ DASHBOARD ADMINISTRADOR                         │
│                                                 │
│ [Registrar Venta] [Filtros Avanzados]          │
│ [Descargar Excel Mensual]                      │
│                                                 │
│ Filtros:                                        │
│ - Por Vendedor                                  │
│ - Por Fecha/Mes                                 │
│ - Por Estado                                    │
│                                                 │
│ Lista de Todas las Ventas                       │
│ ┌───────────────────────────────────────────┐  │
│ │ Vendedor A - Venta #1 - Pendiente [Validar]│  │
│ │ Vendedor B - Venta #2 - Visto             │  │
│ │ Vendedor A - Venta #3 - Pendiente [Validar]│  │
│ └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
         │                    │                │
         │                    │                │
    [Clic Venta]         [Validar]      [Excel]
         │                    │                │
         ▼                    ▼                ▼
┌──────────────────┐  ┌──────────────┐  ┌─────────────┐
│ Detalle de Venta │  │ Cambia estado│  │ Descarga    │
│                  │  │ a "VISTO"    │  │ XLSX del mes│
│ [Ver Comprobante]│  │              │  │ seleccionado│
│ [Llamar]         │  └──────────────┘  └─────────────┘
│ [Email]          │
│ [Copiar Dir]     │
│ [Marcar Visto]   │
└──────────────────┘
```

---

## 🎬 5. CASOS DE USO DETALLADOS

### 5.1 CU-001: Registrar Nueva Venta (Vendedor)

**Actor:** Vendedor  
**Precondición:** Usuario autenticado como vendedor  
**Flujo Principal:**

1. Vendedor hace clic en "Registrar Nueva Venta"
2. Sistema muestra formulario vacío
3. Vendedor ingresa:
   - Nombre del cliente
   - Dirección del cliente
   - Teléfono del cliente
   - Correo electrónico del cliente
   - Producto
   - Valor de la venta
   - Selecciona tipo (Cliente o R)
4. Vendedor hace clic en "Subir Comprobante"
5. Sistema abre selector de archivos
6. Vendedor selecciona archivo JPG
7. Sistema valida formato y tamaño
8. Sistema muestra vista previa de la imagen
9. Vendedor hace clic en "Guardar Venta"
10. Sistema valida todos los campos
11. Sistema guarda venta con estado "PENDIENTE"
12. Sistema muestra mensaje de éxito
13. Sistema regresa a lista de ventas

**Flujos Alternativos:**

**A1: Archivo no es JPG**
- 7a. Sistema muestra error: "Solo se permiten archivos JPG"
- 7b. Vendedor debe seleccionar otro archivo

**A2: Archivo mayor a 5MB**
- 7a. Sistema muestra error: "El archivo no debe superar 5MB"
- 7b. Vendedor debe comprimir o seleccionar otro archivo

**A3: Campos incompletos**
- 10a. Sistema resalta campos faltantes en rojo
- 10b. Sistema muestra mensaje: "Complete todos los campos obligatorios"
- 10c. Vendedor completa campos y reintenta

**Postcondición:** Venta creada con estado PENDIENTE y visible en lista del vendedor

---

### 5.2 CU-002: Ver Detalle de Venta (Vendedor)

**Actor:** Vendedor  
**Precondición:** Vendedor tiene al menos una venta registrada  
**Flujo Principal:**

1. Vendedor ve lista de sus ventas
2. Vendedor hace clic en una venta
3. Sistema muestra detalle completo:
   - Todos los datos de la venta
   - Estado actual (badge visual)
   - Comprobante JPG (miniatura)
   - Acciones rápidas:
     - 📞 Llamar (abre app de teléfono)
     - 📧 Enviar correo (abre cliente email)
     - 📋 Copiar dirección (al portapapeles)
4. Vendedor puede:
   - Ver comprobante en tamaño completo (clic en miniatura)
   - Usar acciones rápidas
   - Cerrar y volver a la lista

**Postcondición:** Vendedor consultó información sin modificaciones

---

### 5.3 CU-003: Validar Venta (Administrador)

**Actor:** Administrador  
**Precondición:** Existe al menos una venta con estado PENDIENTE  
**Flujo Principal:**

1. Administrador ve lista de todas las ventas
2. Administrador identifica ventas con estado "PENDIENTE"
3. Administrador hace clic en una venta pendiente
4. Sistema muestra detalle completo
5. Administrador revisa:
   - Datos del cliente
   - Valor y producto
   - Comprobante JPG (lo visualiza)
6. Administrador hace clic en "Marcar como Visto"
7. Sistema cambia estado a "VISTO"
8. Sistema registra fecha de validación
9. Sistema muestra mensaje: "Venta validada correctamente"
10. Sistema actualiza badge visual a "VISTO" (verde)

**Flujos Alternativos:**

**A1: Comprobante inválido o sospechoso**
- 5a. Administrador identifica problema en comprobante
- 5b. Administrador NO marca como visto
- 5c. Administrador debe contactar al vendedor (fuera del sistema)

**Postcondición:** Venta cambia de PENDIENTE a VISTO con registro de fecha

---

### 5.4 CU-004: Descargar Excel Mensual (Administrador)

**Actor:** Administrador  
**Precondición:** Usuario autenticado como administrador  
**Flujo Principal:**

1. Administrador hace clic en "Descargar Excel"
2. Sistema muestra modal con opciones:
   - Seleccionar mes y año
   - Seleccionar vendedor (o "Todos")
   - Botón "Generar Excel"
3. Administrador selecciona mes/año
4. Administrador selecciona vendedor (o deja "Todos")
5. Administrador hace clic en "Generar Excel"
6. Sistema filtra ventas por:
   - Mes y año seleccionado
   - Vendedor (si se especificó)
7. Sistema genera archivo .xlsx con columnas:
   - Vendedor
   - Producto
   - Valor
   - Cliente
   - Dirección
   - Teléfono
   - Correo
   - Fecha
   - Estado
   - Tipo (C/R)
   - Observación
8. Sistema descarga archivo: `ventas_[mes]_[año]_[vendedor].xlsx`
9. Sistema muestra mensaje: "Excel generado correctamente"

**Flujos Alternativos:**

**A1: No hay ventas en el período**
- 7a. Sistema muestra mensaje: "No hay ventas en el período seleccionado"
- 7b. No genera archivo

**A2: Error al generar Excel**
- 8a. Sistema muestra error: "Error al generar Excel, intente nuevamente"
- 8b. Administrador reintenta

**Postcondición:** Archivo Excel descargado con ventas del período

---

### 5.5 CU-005: Filtrar Ventas (Ambos Roles)

**Actor:** Vendedor o Administrador  
**Flujo Principal:**

1. Usuario hace clic en "Filtros"
2. Sistema muestra panel de filtros:
   - **Vendedor:** Por fecha, por estado
   - **Admin:** Por vendedor, por fecha, por estado, por mes
3. Usuario selecciona criterios
4. Usuario hace clic en "Aplicar Filtros"
5. Sistema filtra lista según criterios
6. Sistema muestra contador: "X ventas encontradas"
7. Usuario puede limpiar filtros con "Limpiar"

**Reglas de Filtrado:**
- Vendedor solo ve sus datos (filtro implícito)
- Admin ve todos (sin filtro implícito)
- Fechas: Rango "Desde - Hasta"
- Estado: Checkbox múltiple (Pendiente, Visto)
- Mes: Selector de mes/año

**Postcondición:** Lista actualizada según filtros aplicados

---

## 🔐 6. REGLAS DE NEGOCIO

### 6.1 Reglas Generales

| ID | REGLA | CRITICIDAD |
|----|-------|------------|
| RN-001 | Toda venta debe tener comprobante JPG obligatorio | ALTA |
| RN-002 | Toda venta inicia con estado PENDIENTE | ALTA |
| RN-003 | Solo el administrador puede cambiar estado a VISTO | ALTA |
| RN-004 | Vendedor solo accede a sus propias ventas | ALTA |
| RN-005 | Administrador accede a todas las ventas | ALTA |
| RN-006 | No se pueden editar ventas después de creadas | MEDIA |
| RN-007 | No se pueden eliminar ventas | MEDIA |
| RN-008 | El valor de venta debe ser mayor a 0 | ALTA |
| RN-009 | El correo debe tener formato válido | MEDIA |
| RN-010 | El teléfono debe tener mínimo 7 dígitos | BAJA |
| RN-011 | Excel solo descarga ventas del mes seleccionado | ALTA |
| RN-012 | Comprobante máximo 5MB de tamaño | MEDIA |

### 6.2 Reglas de Estado

```
PENDIENTE ──[Admin: Marcar Visto]──> VISTO
    │
    └──[No hay vuelta atrás]──> Estado final
```

**Transiciones NO permitidas:**
- ❌ VISTO → PENDIENTE
- ❌ Vendedor → Cambiar estado
- ❌ Eliminar venta en cualquier estado

### 6.3 Reglas de Exportación Excel

1. **Rango temporal:** Solo ventas del mes/año seleccionado
2. **Filtro de vendedor:** Opcional (individual o todos)
3. **Formato de fecha en Excel:** DD/MM/YYYY
4. **Formato de valor:** Decimal con 2 decimales
5. **Estado en Excel:** Texto legible (PENDIENTE / VISTO)
6. **Tipo en Excel:** C (Cliente) / R
7. **Nombre de archivo:** `ventas_[MES]_[AÑO]_[VENDEDOR].xlsx`

---

## 🖥️ 7. ESPECIFICACIONES DE INTERFAZ

### 7.1 Pantalla: Selección de Rol

**Elementos:**
- Logotipo o título de la app
- Dos botones grandes:
  - "Soy Administrador"
  - "Soy Vendedor"

**Comportamiento:**
- Clic en "Administrador" → Ir a dashboard admin
- Clic en "Vendedor" → Mostrar selector de ID vendedor

### 7.2 Pantalla: Selector de Vendedor

**Elementos:**
- Título: "Selecciona tu ID de Vendedor"
- Dropdown o lista de vendedores
- Botón "Continuar"

**Comportamiento:**
- Seleccionar vendedor activa botón
- Clic en "Continuar" → Ir a dashboard vendedor

### 7.3 Pantalla: Dashboard Vendedor

**Componentes Principales:**

1. **Encabezado:**
   - Nombre del vendedor
   - Botón "Cerrar Sesión"

2. **Barra de Acciones:**
   - Botón primario: "Registrar Nueva Venta"
   - Botón secundario: "Filtros"

3. **Lista de Ventas:**
   - Card por cada venta
   - Información visible:
     - Cliente
     - Producto
     - Valor
     - Fecha
     - Estado (badge)
   - Clic en card → Ver detalle

4. **Indicadores:**
   - Total de ventas
   - Ventas pendientes
   - Ventas vistas

### 7.4 Pantalla: Dashboard Administrador

**Componentes Principales:**

1. **Encabezado:**
   - Título: "Panel de Administración"
   - Botón "Cerrar Sesión"

2. **Barra de Acciones:**
   - Botón primario: "Descargar Excel"
   - Botón secundario: "Filtros Avanzados"
   - (Opcional) "Registrar Venta"

3. **Panel de Filtros:**
   - Filtro por vendedor
   - Filtro por mes/año
   - Filtro por estado
   - Botón "Aplicar" y "Limpiar"

4. **Lista de Ventas:**
   - Tabla o cards
   - Información visible:
     - Vendedor
     - Cliente
     - Producto
     - Valor
     - Fecha
     - Estado
     - Botón "Validar" (si pendiente)

5. **Indicadores Globales:**
   - Total ventas del sistema
   - Ventas pendientes de validación
   - Total validadas

### 7.5 Pantalla: Detalle de Venta

**Secciones:**

1. **Información del Cliente:**
   - Nombre
   - Dirección (con botón copiar)
   - Teléfono (con botón llamar)
   - Correo (con botón email)

2. **Información de la Venta:**
   - Producto
   - Valor (destacado)
   - Fecha
   - Tipo (C/R)
   - Estado (badge)
   - Vendedor (si es admin)

3. **Comprobante:**
   - Miniatura del JPG
   - Clic para ver en tamaño completo

4. **Acciones:**
   - **Vendedor:**
     - 📞 Llamar
     - 📧 Email
     - 📋 Copiar dirección
     - [Volver]
   
   - **Administrador:**
     - 📞 Llamar
     - 📧 Email
     - 📋 Copiar dirección
     - [Marcar como Visto] (si pendiente)
     - [Volver]

### 7.6 Modal: Registrar Nueva Venta

**Formulario con secciones:**

1. **Datos del Cliente:**
   - Campo: Nombre (texto)
   - Campo: Dirección (texto)
   - Campo: Teléfono (numérico)
   - Campo: Correo (email)

2. **Datos de la Venta:**
   - Campo: Producto (texto)
   - Campo: Valor (decimal)
   - Selector: Tipo (Cliente / R)

3. **Comprobante:**
   - Botón: "Subir JPG"
   - Vista previa de imagen
   - Validación: Solo JPG, máx 5MB

4. **Acciones:**
   - Botón primario: "Guardar Venta"
   - Botón secundario: "Cancelar"

### 7.7 Modal: Descargar Excel (Solo Admin)

**Elementos:**
- Selector: Mes (dropdown)
- Selector: Año (dropdown)
- Selector: Vendedor (dropdown con opción "Todos")
- Botón primario: "Generar Excel"
- Botón secundario: "Cancelar"

**Validación:**
- Mes y año obligatorios
- Vendedor puede ser "Todos"

---

## 🔧 8. ESPECIFICACIONES TÉCNICAS

### 8.1 Tecnologías Base (Actual)

- **Frontend:** React 19.2.0
- **Build Tool:** Vite 7.2.4
- **Linter:** ESLint 9.39.1

### 8.2 Tecnologías Recomendadas para Implementar

#### Gestión de Estado:
- **Opción 1:** Context API de React (para app pequeña)
- **Opción 2:** Zustand (para escalabilidad)

#### Enrutamiento:
- **React Router v6** (para navegación entre vistas)

#### Formularios:
- **React Hook Form** + **Zod** (validación)

#### Exportación Excel:
- **SheetJS (xlsx)** o **ExcelJS**

#### Manejo de Imágenes:
- **FileReader API** (vista previa)
- **Base64 encoding** (almacenamiento temporal)

#### Almacenamiento:
- **Opción 1:** localStorage (desarrollo/prototipo)
- **Opción 2:** Firebase Firestore (producción)
- **Opción 3:** Backend REST API + Base de datos

#### UI/Estilos:
- **Opción 1:** CSS Modules (ya configurado con Vite)
- **Opción 2:** Tailwind CSS
- **Opción 3:** Material-UI o Ant Design

### 8.3 Estructura de Carpetas Propuesta

```
src/
├── assets/                    # Imágenes, iconos
├── components/                # Componentes reutilizables
│   ├── common/               # Botones, modals, badges
│   ├── ventas/               # Cards, listas de ventas
│   └── forms/                # Formularios
├── contexts/                 # Context API para estado global
│   ├── AuthContext.jsx       # Autenticación y rol
│   └── VentasContext.jsx     # Estado de ventas
├── hooks/                    # Custom hooks
│   ├── useVentas.js         # Lógica de ventas
│   └── useExportExcel.js    # Exportación Excel
├── pages/                    # Páginas principales
│   ├── WelcomePage.jsx      # Selección de rol
│   ├── VendorSelectionPage.jsx
│   ├── VendedorDashboard.jsx
│   ├── AdminDashboard.jsx
│   └── VentaDetailPage.jsx
├── services/                 # Lógica de negocio
│   ├── ventasService.js     # CRUD ventas
│   ├── excelService.js      # Generación Excel
│   └── storageService.js    # Persistencia
├── utils/                    # Utilidades
│   ├── validators.js        # Validaciones
│   ├── formatters.js        # Formateo de datos
│   └── constants.js         # Constantes
├── App.jsx                   # Componente principal
└── main.jsx                  # Punto de entrada
```

### 8.4 Estado Global (Context)

```javascript
// Estructura del AuthContext
{
  user: {
    rol: 'VENDEDOR' | 'ADMINISTRADOR',
    vendedorId: 'string' | null,
    vendedorNombre: 'string' | null
  },
  login: (rol, vendedorData) => void,
  logout: () => void
}

// Estructura del VentasContext
{
  ventas: Array<Venta>,
  loading: boolean,
  error: string | null,
  agregarVenta: (venta) => Promise<void>,
  obtenerVentas: (filtros) => Promise<void>,
  cambiarEstado: (id, nuevoEstado) => Promise<void>,
  filtrarVentas: (criterios) => Array<Venta>
}
```

---

## 📱 9. ACCIONES RÁPIDAS

### 9.1 Acción: Llamar

**Trigger:** Clic en icono/botón de teléfono  
**Comportamiento:**
```javascript
// Desktop: Mostrar número y opción copiar
// Móvil: Abrir app de teléfono
window.location.href = `tel:${telefono}`;
```

### 9.2 Acción: Enviar Email

**Trigger:** Clic en icono/botón de correo  
**Comportamiento:**
```javascript
// Abrir cliente de email con datos prellenados
window.location.href = `mailto:${email}?subject=Consulta sobre venta&body=Hola ${nombreCliente},`;
```

### 9.3 Acción: Copiar Dirección

**Trigger:** Clic en icono/botón copiar  
**Comportamiento:**
```javascript
// Copiar al portapapeles
navigator.clipboard.writeText(direccion);
// Mostrar toast: "Dirección copiada"
```

---

## 📊 10. EXPORTACIÓN EXCEL - ESPECIFICACIONES

### 10.1 Estructura del Excel

**Nombre de hoja:** "Ventas [Mes] [Año]"

**Columnas (orden):**
1. Vendedor
2. Producto
3. Valor
4. Cliente
5. Dirección
6. Teléfono
7. Correo
8. Fecha
9. Estado
10. Tipo
11. Observación

### 10.2 Formato de Columnas

| COLUMNA | FORMATO | ANCHO | ALINEACIÓN |
|---------|---------|-------|------------|
| Vendedor | Texto | 20 | Izquierda |
| Producto | Texto | 30 | Izquierda |
| Valor | Decimal (2 decimales) | 15 | Derecha |
| Cliente | Texto | 25 | Izquierda |
| Dirección | Texto | 40 | Izquierda |
| Teléfono | Texto | 15 | Centro |
| Correo | Texto | 30 | Izquierda |
| Fecha | DD/MM/YYYY | 12 | Centro |
| Estado | Texto | 12 | Centro |
| Tipo | C/R | 8 | Centro |
| Observación | Texto | 50 | Izquierda |

### 10.3 Estilos

**Fila de encabezado:**
- Fondo: #4472C4 (azul)
- Texto: Blanco, negrita
- Bordes: Completos

**Filas de datos:**
- Fondo alterno: Blanco / #F2F2F2
- Bordes: Laterales solamente
- Texto: Negro, regular

**Totales (última fila):**
- "TOTAL:" en columna Producto
- Suma de valores en columna Valor
- Negrita

### 10.4 Ejemplo de Salida

```
| Vendedor | Producto | Valor | Cliente | Estado | ... |
|----------|----------|-------|---------|--------|-----|
| Juan Pérez | Laptop HP | $850.00 | María López | VISTO | ... |
| Juan Pérez | Mouse | $25.00 | Pedro Gómez | PENDIENTE | ... |
| Ana García | Teclado | $45.00 | Luis Martín | VISTO | ... |
|----------|----------|-------|---------|--------|-----|
|          | TOTAL:   | $920.00 |       |        |     |
```

---

## 🚀 11. PLAN DE IMPLEMENTACIÓN

### Fase 1: Configuración y Setup (1-2 días)
- ✅ Instalar dependencias necesarias
- ✅ Configurar estructura de carpetas
- ✅ Configurar Context API
- ✅ Configurar React Router

### Fase 2: Autenticación y Navegación (2-3 días)
- Pantalla de bienvenida
- Selector de rol
- Selector de vendedor
- Lógica de autenticación
- Enrutamiento protegido

### Fase 3: Dashboard Vendedor (3-4 días)
- Vista de lista de ventas
- Formulario de registro
- Subida de imágenes
- Detalle de venta
- Filtros básicos

### Fase 4: Dashboard Administrador (3-4 días)
- Vista de todas las ventas
- Filtros avanzados
- Validación de ventas
- Cambio de estados

### Fase 5: Exportación Excel (2 días)
- Implementar generación Excel
- Aplicar formatos
- Filtrado por mes
- Descarga de archivo

### Fase 6: Acciones Rápidas (1 día)
- Integrar llamadas telefónicas
- Integrar envío de emails
- Implementar copiar al portapapeles

### Fase 7: Persistencia de Datos (2-3 días)
- Configurar almacenamiento
- Implementar CRUD completo
- Manejo de imágenes

### Fase 8: Pulido y Testing (2-3 días)
- Validaciones finales
- Mensajes de error/éxito
- Responsive design
- Testing de flujos

**Total estimado:** 16-22 días de desarrollo

---

## 📝 12. VALIDACIONES Y MENSAJES

### 12.1 Mensajes de Éxito

| ACCIÓN | MENSAJE |
|--------|---------|
| Venta registrada | ✅ "Venta registrada correctamente" |
| Venta validada | ✅ "Venta validada correctamente" |
| Excel generado | ✅ "Excel generado y descargado" |
| Dirección copiada | ✅ "Dirección copiada al portapapeles" |

### 12.2 Mensajes de Error

| ERROR | MENSAJE |
|-------|---------|
| Campos incompletos | ⚠️ "Complete todos los campos obligatorios" |
| Archivo no JPG | ❌ "Solo se permiten archivos JPG" |
| Archivo muy grande | ❌ "El archivo no debe superar 5MB" |
| Email inválido | ❌ "Ingrese un correo electrónico válido" |
| Valor inválido | ❌ "El valor debe ser mayor a 0" |
| No hay ventas | ℹ️ "No hay ventas en el período seleccionado" |

### 12.3 Validaciones en Tiempo Real

- **Email:** Validar formato mientras escribe
- **Teléfono:** Solo permitir números
- **Valor:** Solo permitir decimales
- **JPG:** Validar al seleccionar archivo
- **Campos obligatorios:** Marcar en rojo si están vacíos

---

## 🎨 13. GUÍA DE ESTADOS VISUALES

### 13.1 Badges de Estado

```
PENDIENTE
├── Color: #FFA500 (Naranja)
├── Texto: "Pendiente"
└── Icono: 🕒

VISTO
├── Color: #4CAF50 (Verde)
├── Texto: "Visto"
└── Icono: ✅
```

### 13.2 Indicadores Visuales

**Card de Venta:**
- Hover: Sombra elevada + cursor pointer
- Seleccionada: Borde azul
- Pendiente: Barra lateral naranja
- Vista: Barra lateral verde

**Botones:**
- Primario: Azul (#4472C4)
- Secundario: Gris (#757575)
- Peligro: Rojo (#F44336)
- Deshabilitado: Gris claro (#BDBDBD)

---

## 🔍 14. CASOS EXTREMOS Y MANEJO

### 14.1 Escenarios Especiales

**Vendedor sin ventas:**
- Mostrar mensaje amigable
- Botón destacado "Registra tu primera venta"

**Admin sin ventas pendientes:**
- Mostrar mensaje: "No hay ventas pendientes"
- Mostrar solo filtros y lista completa

**Imagen muy grande:**
- Comprimir automáticamente (opcional)
- O rechazar y pedir otra

**Sin conexión (futuro):**
- Guardar en cola local
- Sincronizar cuando haya conexión

### 14.2 Performance

**Paginación:**
- Si hay más de 50 ventas, paginar de 20 en 20

**Carga de imágenes:**
- Mostrar placeholder mientras carga
- Lazy loading en lista

**Exportación Excel:**
- Mostrar spinner mientras genera
- Deshabilitar botón durante proceso

---

## ✅ 15. CHECKLIST DE FUNCIONALIDADES

### Core Features
- [ ] Login con selección de rol
- [ ] Selector de ID vendedor
- [ ] Dashboard vendedor
- [ ] Dashboard administrador
- [ ] Registro de ventas
- [ ] Visualización de ventas
- [ ] Detalle de venta
- [ ] Cambio de estado (admin)
- [ ] Exportación Excel
- [ ] Filtros por rol

### Características Secundarias
- [ ] Vista previa de imagen
- [ ] Validación de JPG
- [ ] Acciones rápidas (llamar, email, copiar)
- [ ] Mensajes de éxito/error
- [ ] Indicadores visuales
- [ ] Búsqueda en tiempo real

### Validaciones
- [ ] Email válido
- [ ] Teléfono numérico
- [ ] Valor > 0
- [ ] Archivo JPG < 5MB
- [ ] Campos obligatorios

### Permisos
- [ ] Vendedor solo ve sus ventas
- [ ] Admin ve todas las ventas
- [ ] Solo admin cambia estados
- [ ] Solo admin descarga Excel

---

## 📞 16. GLOSARIO

| TÉRMINO | DEFINICIÓN |
|---------|------------|
| **Venta** | Registro de transacción comercial |
| **Comprobante** | Imagen JPG del voucher de pago |
| **Validar** | Marcar venta como "VISTO" |
| **Tipo C** | Venta a Cliente |
| **Tipo R** | Venta de tipo R (según negocio) |
| **Pendiente** | Venta no validada por admin |
| **Visto** | Venta validada por admin |
| **Acciones rápidas** | Llamar, Email, Copiar |
| **Excel mensual** | Reporte del mes en formato .xlsx |

---

## 🎯 CONCLUSIÓN

Este documento define la **arquitectura funcional completa** del sistema de registro de ventas, incluyendo:

✅ **Roles claramente definidos** (Vendedor y Administrador)  
✅ **Permisos detallados** por rol  
✅ **Flujos de navegación** completos  
✅ **Casos de uso** paso a paso  
✅ **Reglas de negocio** críticas  
✅ **Especificaciones de interfaz** para cada pantalla  
✅ **Plan de implementación** por fases  
✅ **Validaciones y mensajes** del sistema  

Con esta arquitectura, el equipo de desarrollo puede:
- Implementar la aplicación sin ambigüedades
- Respetar las pantallas ya diseñadas
- Garantizar que la lógica funcional sea correcta
- Mantener coherencia en todo el sistema

---

**Próximos pasos recomendados:**
1. Revisar y aprobar esta arquitectura
2. Comenzar implementación por Fase 1
3. Iterar con feedback continuo
4. Mantener este documento actualizado

---

*Documento generado el 10 de enero de 2026*  
*Versión: 1.0*
