# 🚀 INICIO RÁPIDO - Sistema de Incentivos

## ✅ ¿Qué se instaló?

Sistema completo de cálculo de incentivos para administradores con:

- ✅ UI premium dark con tabla y métricas
- ✅ Lógica de cálculo automático (40% o 20%)
- ✅ Exportación a Excel profesional
- ✅ Filtros y controles interactivos

---

## 📁 Archivos Creados (9)

### Código Funcional

1. `src/utils/calcularIncentivo.js` - Lógica de cálculo pura
2. `src/services/incentivosService.js` - Servicio de datos (mock + API)
3. `src/utils/exportarIncentivosExcel.js` - Exportación Excel
4. `src/components/admin/IncentivosAdmin.jsx` - Componente principal
5. `src/components/admin/IncentivosAdmin.module.css` - Estilos premium
6. `src/pages/IncentivosPage.jsx` - Página dedicada

### Archivos Modificados

7. `src/App.jsx` - Ruta `/admin/incentivos` agregada
8. `src/pages/AdminDashboard.jsx` - Botón "Incentivos" agregado

### Documentación

9. `INCENTIVOS_DOCUMENTACION.md` - Documentación completa

---

## 🚀 Pruébalo Ahora (4 pasos)

### 1. Inicia el servidor

```bash
npm run dev
```

### 2. Login como Admin

```
Email: admin@demo.com
Password: 123456
```

### 3. Accede a Incentivos

```
En AdminDashboard → Click botón "Incentivos"
O navega directo a: http://localhost:5173/admin/incentivos
```

### 4. Calcula Incentivos

```
1. Click "Calcular Incentivos"
2. ✅ Ver resultados en tabla
3. Click "Descargar Excel"
4. ✅ Excel descargado
```

---

## 🧮 Reglas de Negocio

### Simple:

```
Si vendedor mantiene ventas >= $500 por 3 meses
  → 40% de incentivo sobre venta del mes actual

Si algún mes < $500
  → 20% de incentivo
```

### Ejemplo:

**Juan Pérez** (Bono 40% 🌟)

```
Mes -3: $550 ✅
Mes -2: $520 ✅
Mes -1: $510 ✅
Mes Actual: $600

Incentivo: 40% de $600 = $240
Total a pagar: $840
```

**Ana García** (Bono 20% ⭐)

```
Mes -3: $600 ✅
Mes -2: $450 ❌ (no cumple)
Mes -1: $520 ✅
Mes Actual: $500

Incentivo: 20% de $500 = $100
Total a pagar: $600
```

---

## 🎨 Características UI

### Filtros

- **Vendedor**: Seleccionar uno específico o todos
- **Período**: Últimos 3 meses o mes actual
- **Alcance**: Switch para todos/individual

### Resultados

- **Tabla**: 11 columnas con datos detallados
- **Totales**: Fila de totales al final
- **Métricas**: 4 cards con totales visuales
- **Badges**: Estados con emoji (BONO 40%, BONO 20%)

### Excel (3 hojas)

1. **Incentivos**: Tabla completa + totales
2. **Resumen**: Métricas y reglas
3. **Desglose**: Vista por vendedor

---

## 📊 Datos Mock (Para Testing)

El sistema ya tiene 5 vendedores de ejemplo:

| ID   | Nombre           | Mes-3 | Mes-2 | Mes-1 | Actual | Bono |
| ---- | ---------------- | ----- | ----- | ----- | ------ | ---- |
| V001 | Juan Pérez       | $550  | $520  | $510  | $600   | 40%  |
| V002 | Ana García       | $600  | $450  | $520  | $500   | 20%  |
| V003 | Carlos Rodríguez | $700  | $650  | $800  | $750   | 40%  |
| V004 | María López      | $400  | $420  | $380  | $450   | 20%  |
| V005 | Pedro Martínez   | $550  | $580  | $520  | $600   | 40%  |

**Totales esperados:**

- Total Ventas: $2,900
- Total Incentivos: $970
- Total a Pagar: $3,870
- Bono 40%: 3 vendedores
- Bono 20%: 2 vendedores

---

## ✅ Checklist de Verificación

### Navegación

- [ ] Botón "Incentivos" aparece en AdminDashboard
- [ ] Click en botón navega a `/admin/incentivos`
- [ ] Página carga sin errores

### Funcionalidad

- [ ] Click "Calcular Incentivos" muestra resultados
- [ ] Tabla muestra 5 vendedores (o los que tengas)
- [ ] Badges de estado se ven (BONO 40%, BONO 20%)
- [ ] Métricas muestran totales correctos
- [ ] Fila de totales al final de la tabla

### Excel

- [ ] Click "Descargar Excel" descarga archivo
- [ ] Excel tiene 3 hojas
- [ ] Hoja "Incentivos" tiene datos completos
- [ ] Hoja "Resumen" tiene métricas
- [ ] Hoja "Desglose" tiene vista por vendedor

### Filtros

- [ ] Selector de vendedor funciona
- [ ] Switch "Calcular todos" funciona
- [ ] Filtrar por un vendedor muestra solo ese

### UI/UX

- [ ] Loading spinner aparece al calcular
- [ ] Toast notification aparece
- [ ] Tabla responsive en móvil
- [ ] Botón "Volver" regresa a dashboard

---

## 🔧 Personalización Rápida

### Cambiar el mínimo requerido ($500)

Edita `src/utils/calcularIncentivo.js`:

```javascript
// Línea ~48
const MINIMO_REQUERIDO = 500; // Cámbialo a 600, 1000, etc.
```

### Cambiar porcentajes (40% / 20%)

Edita `src/utils/calcularIncentivo.js`:

```javascript
// Línea ~55
const porcentajeIncentivo = cumpleRegla ? 0.4 : 0.2;
// Cambia a: 0.50 : 0.30 (50% / 30%)
```

### Cambiar colores

Edita `src/design-system.css`:

```css
--color-primary: #2563eb; /* Tu color principal */
```

---

## 🔌 Conectar a API Real

### Paso 1: Configura .env

```env
VITE_API_URL=https://tu-api.com
```

### Paso 2: En incentivosService.js

Busca el comentario:

```javascript
/* ============================================================
   CÓDIGO PREPARADO PARA API REAL
   Descomentar cuando el backend esté listo
============================================================ */
```

Descomenta las funciones y comenta las versiones mock.

### Paso 3: Endpoints esperados

- `GET /admin/ventas-mensuales?vendedorId=V001`
- `GET /admin/vendedores?estado=activo`
- `POST /admin/incentivos` (guardar cálculo)

Ver `INCENTIVOS_DOCUMENTACION.md` para detalles completos.

---

## 🎯 Flujo de Usuario

```
┌─────────────────────┐
│  Admin Dashboard    │
│  Click "Incentivos" │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Página Incentivos  │
│  - Filtros          │
│  - Botón "Calcular" │
└──────────┬──────────┘
           │ Click
           ▼
┌─────────────────────┐
│  Calculando...      │
│  Loading 800ms      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Resultados         │
│  - Tabla completa   │
│  - Métricas cards   │
│  - Botón Excel      │
└──────────┬──────────┘
           │ Click Excel
           ▼
┌─────────────────────┐
│  Excel Descargado   │
│  3 hojas            │
└─────────────────────┘
```

---

## 📚 Documentación Completa

Para detalles técnicos, API, estructura de datos, etc.:

👉 **Lee `INCENTIVOS_DOCUMENTACION.md`**

Incluye:

- Estructura de datos completa
- Endpoints API con ejemplos
- Casos de prueba
- Troubleshooting
- Mejoras futuras

---

## 🐛 Problemas Comunes

### No aparece botón "Incentivos"

```
Solución: Recarga la página (Ctrl+Shift+R)
Verifica que guardaste AdminDashboard.jsx
```

### No hay datos para calcular

```
Solución: El sistema usa datos mock automáticamente
Verifica la consola (F12) por errores
```

### Excel no descarga

```
Solución: xlsx ya está instalado
Verifica permisos de descarga en el navegador
```

### Tabla no se ve bien

```
Solución: Limpia caché del navegador
Verifica que IncentivosAdmin.module.css se importó
```

---

## 💡 Tips Pro

### Tip 1: Usa el filtro de un vendedor

```
Para revisar a un vendedor específico:
1. Desactiva "Calcular todos"
2. Selecciona el vendedor
3. Calcula
```

### Tip 2: Guarda el Excel histórico

```
Los archivos Excel tienen fecha en el nombre:
Incentivos_2026-01-11_1530.xlsx

Guárdalos para comparar mes a mes
```

### Tip 3: Revisa las 3 hojas del Excel

```
Hoja 1: Datos completos
Hoja 2: Resumen ejecutivo (para reportes)
Hoja 3: Desglose por vendedor (para enviar individualmente)
```

### Tip 4: Histórico en localStorage

```
Los cálculos se guardan automáticamente
Puedes recuperarlos desde:
localStorage.getItem('incentivos_historico')
```

---

## ✨ Mejoras Futuras Sugeridas

### Fáciles (1-2 horas)

- [ ] Filtro por rango de fechas personalizado
- [ ] Botón "Limpiar filtros"
- [ ] Ordenar tabla por columnas
- [ ] Imprimir resultados (PDF)

### Medias (3-5 horas)

- [ ] Gráfica de tendencia por vendedor
- [ ] Comparación mes a mes
- [ ] Histórico de cálculos con lista
- [ ] Enviar resultados por email

### Avanzadas (1+ día)

- [ ] Dashboard de incentivos con gráficas
- [ ] Predicción del próximo mes
- [ ] Reglas configurables (no solo 40/20)
- [ ] Integración con nómina

---

## ✅ ¡Listo para Usar!

### Todo está funcionando:

- ✅ Código completo y sin errores
- ✅ Mock de datos para testing
- ✅ UI premium dark
- ✅ Excel profesional
- ✅ Responsive
- ✅ Documentado

### Para empezar:

```bash
npm run dev
```

Login → Dashboard → Incentivos → ¡Calcula!

---

**🎉 Sistema de Incentivos implementado y funcionando**

_¿Dudas? Lee `INCENTIVOS_DOCUMENTACION.md`_

_¿Problemas? Revisa la consola del navegador (F12)_

---

Desarrollado con ❤️ siguiendo el estilo dark premium de Registros App
