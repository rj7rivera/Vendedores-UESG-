# Guía Rápida - Sistema de Pedidos UESG

## 🎯 Para Administradores

### Cómo asignar un pedido a un vendedor:

1. **Ir a "Gestión de Pedidos"**
   - Desde el dashboard de administrador

2. **Seleccionar tab "Crear/Editar Pedido"**

3. **Seleccionar vendedor del dropdown**
   ```
   Seleccionar Vendedor: [Milton Pacheco ▼]
   ```

4. **Clic en "Generar Pedido"**
   - Solo disponible del día 5 al 20 del mes

5. **Agregar productos**
   - Escanear códigos de barras/QR
   - O buscar manualmente

6. **Tipos de productos**:
   - **Pedido Inicial**: Máximo 40 prendas
   - **Reposición**: Sin límite (activa modo reposición)

### Ventana de pedidos:
- **Días 5-20**: Ventana abierta ✅
- **Días 1-4 y 21-31**: Ventana cerrada ❌

---

## 👤 Para Vendedores

### Ver mi pedido asignado:

1. **Ir a "Mi Pedido"**
   - Desde el dashboard de vendedor

2. **Ver información del pedido**:
   ```
   ╔══════════════════════════════════════╗
   ║ Pedido asignado por Administración   ║
   ║ Vendedor: Tu Nombre                  ║
   ║ ID: PED-XXXX                         ║
   ║ Estado: 🟢 Activo                   ║
   ╚══════════════════════════════════════╝
   ```

3. **Ver productos disponibles**:
   - Lista completa con stock
   - Colores según disponibilidad

### Realizar una venta:

1. **Ir a "Nueva Venta"**

2. **Llenar datos del cliente**

3. **Seleccionar producto**:
   ```
   Producto del Pedido: [Camiseta Portugal (Stock: 5 uds) ▼]
   ```

4. **Ingresar cantidad**:
   - Solo hasta el stock disponible

5. **Completar venta**

6. **El stock se descuenta automáticamente**

### ⚠️ Restricciones:

❌ **NO puedes**:
- Vender productos que no están en tu pedido
- Vender más cantidad del stock disponible
- Vender si tu pedido está cerrado
- Crear tu propio pedido (lo asigna el admin)

✅ **SÍ puedes**:
- Ver tu pedido activo en tiempo real
- Vender cualquier producto asignado
- Ver stock actualizado después de cada venta

---

## 🔄 Flujo completo de ejemplo

### Escenario: Milton Pacheco vende camisetas

#### Paso 1: Admin crea el pedido
```
Admin → Gestión de Pedidos → Crear/Editar Pedido
Vendedor: Milton Pacheco
Agregar producto: Camiseta Portugal (10 uds)
```

#### Paso 2: Milton ve su pedido
```
Milton → Mi Pedido
Ver: Camiseta Portugal (10 uds disponibles)
```

#### Paso 3: Milton hace una venta
```
Milton → Nueva Venta
Cliente: Juan Pérez
Producto: Camiseta Portugal
Cantidad: 2
Valor: $30
```

#### Paso 4: Stock actualizado
```
Milton → Mi Pedido
Ver: Camiseta Portugal (8 uds disponibles) ✅
```

#### Paso 5: Admin ve cambios
```
Admin → Gestión de Pedidos
Ver: Pedido de Milton
     Camiseta Portugal: 8 uds (vendidas: 2)
```

---

## 📱 Mensajes del sistema

### Mensajes de éxito ✅:
- "Pedido generado exitosamente"
- "Venta registrada. Stock actualizado correctamente"
- "Pedido cerrado y X productos asignados"

### Mensajes de error ❌:
- "No tienes un pedido activo. Contacta al administrador"
- "Stock insuficiente (disponible: 5, solicitado: 10)"
- "El producto 'X' no está en tu pedido asignado"
- "Tu pedido está cerrado. No puedes realizar ventas"
- "Ventana cerrada. Los pedidos se pueden crear del día 5 al 20"

### Mensajes informativos ℹ️:
- "Tu pedido está vacío. El administrador debe agregar productos"
- "El administrador debe asignarte un pedido para que puedas vender"

---

## 🆘 Solución de problemas

### El vendedor no ve su pedido:
1. Verificar que el admin haya creado el pedido
2. Verificar que se seleccionó el vendedor correcto
3. Refrescar la página

### No puedo vender un producto:
1. Verificar que el producto esté en "Mi Pedido"
2. Verificar que haya stock disponible
3. Verificar que el pedido esté activo

### No puedo crear pedido (Admin):
1. Verificar la fecha (día 5-20)
2. Verificar que haya vendedores activos
3. Verificar que el vendedor no tenga un pedido activo

---

## 📞 Contacto y soporte

Para más información sobre el sistema, consulta:
- `SISTEMA_PEDIDOS_IMPLEMENTACION.md` - Documentación técnica completa
- Dashboard de administrador - Estadísticas en tiempo real
- Ventana de ayuda en la aplicación
