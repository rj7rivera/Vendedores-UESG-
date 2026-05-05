# 🚀 Guía Rápida - Escaneo con Descripción

## 📱 Para el Vendedor

### ¿Cómo escanear productos?

1. **Abrir** tu pedido activo en "Mi Pedido"
2. **Hacer clic** en botón "➕ Agregar Producto"
3. **Seleccionar** tab "Escanear Código"
4. **Usar** pistola de código de barras o escribir código manualmente

---

## 🔍 Primera vez que escaneas un código

### Ejemplo: Escaneas `USGAHPN0EG002`

1. ✅ **Sistema detecta** el código
2. 📝 **Aparece input**: "Escribe descripción (ej. pantalón táctico)"
3. ✏️ **Escribes**: "pantalón táctico negro"
4. ✅ **Presionas Enter** o botón Guardar
5. 🎉 **Producto agregado** con descripción

**Vista en lista:**
```
Código: USGAHPN0EG002
Descripción: pantalón táctico negro
Cantidad: 1 uds
```

---

## 🔄 Segunda vez (mismo código)

### Escaneas `USGAHPN0EG002` otra vez

1. ✅ **Sistema reconoce** el código
2. ✨ **Autocompletar**: "pantalón táctico negro"
3. ☑️ **Confirmas** sin escribir nada
4. 🎉 **Cantidad incrementa** (1 → 2 uds)

**Vista en lista:**
```
Código: USGAHPN0EG002
Descripción: pantalón táctico negro
Cantidad: 2 uds  ← Se incrementó
```

---

## ⚙️ Opciones Avanzadas

### Omitir descripción (válido)
Si no quieres escribir descripción:
- ✅ Dejar input vacío
- ✅ Hacer clic en "Agregar al Pedido"
- ℹ️ Mostrará "Sin descripción" en la lista

### Editar descripción existente
Cuando el código ya tiene descripción:
- ✏️ **Botón "Editar"** aparece al lado
- 📝 Cambias la descripción
- ✅ Guardas con Enter o botón

### Cambiar cantidad
Antes de agregar al pedido:
- ➕ **Botón "+"**: Incrementa cantidad
- ➖ **Botón "-"**: Reduce cantidad
- 🔢 **Input**: Escribe cantidad directa

---

## 💡 Tips Profesionales

### ✅ Hacer

- 📝 Descripciones cortas y claras
  - ✅ "pantalón táctico"
  - ✅ "chaleco verde L"
  - ✅ "botas negras 42"
  
- 🎯 Usar mismo formato siempre
  - Ayuda a buscar después
  
- ⚡ Escanear rápido
  - El focus vuelve al input automáticamente
  - No necesitas hacer clic

### ❌ Evitar

- ❌ Descripciones muy largas
  - Límite: 80 caracteres
  
- ❌ Duplicar información
  - No pongas el código en la descripción
  - Solo características útiles

---

## 🎯 Flujo de Trabajo Ideal

```
1. Escanear → Descripción → Agregar
2. Escanear → Autocompletado → Agregar
3. Escanear → Autocompletado → Agregar
4. Escanear nuevo → Descripción → Agregar
5. Escanear repetido → Autocompletado → Agregar
```

**Velocidad promedio**: 5-10 productos por minuto

---

## 🐛 Resolución de Problemas

### "No puedo escanear"
- ✅ Verifica que estés en tab "Escanear Código"
- ✅ Haz clic en input de escaneo
- ✅ Prueba escribir código manualmente

### "Se duplica el producto"
- ℹ️ Esto es normal: se incrementa cantidad
- ℹ️ No crea item duplicado, suma cantidades

### "Perdí la descripción"
- ✅ Está guardada en el sistema
- ✅ Al escanear otra vez aparecerá
- ✅ Puedes editarla desde la lista

### "Quiero cambiar descripción"
- ✅ Busca el producto en la lista
- ✅ Haz clic en botón "Editar"
- ✅ Cambia y guarda

---

## 📊 Entender la Lista de Productos

```
┌─────────────────┬──────────────────┬───────────────────────┬──────────┬─────────────┐
│ ID              │ Código           │ Descripción           │ Cantidad │ Tipo        │
├─────────────────┼──────────────────┼───────────────────────┼──────────┼─────────────┤
│ PROD-1768...    │ USGAHPN0EG002    │ pantalón táctico      │ 3 uds    │ Pedido      │
│ PROD-1768...    │ USGAHBE2EG004    │ chaleco verde         │ 1 ud     │ Pedido      │
│ PROD-1768...    │ USGAHBO0EG006    │ Sin descripción       │ 2 uds    │ Reposición  │
└─────────────────┴──────────────────┴───────────────────────┴──────────┴─────────────┘
```

### Columnas:
- **ID**: Identificador único del item
- **Código**: Código de barras escaneado
- **Descripción**: Texto que escribiste
- **Cantidad**: Unidades disponibles
- **Tipo**: Pedido Inicial o Reposición

---

## 🎓 Ejemplo Completo

### Día 1 - Primera vez

```
Escaneo: USGAHPN0EG002
Sistema: Primera vez, escribe descripción
Escribo: "pantalón táctico negro"
Resultado: ✅ Agregado (1 ud)

Escaneo: USGAHBE2EG004
Sistema: Primera vez, escribe descripción
Escribo: "chaleco verde L"
Resultado: ✅ Agregado (1 ud)
```

### Día 2 - Reposición

```
Escaneo: USGAHPN0EG002
Sistema: ✨ Autocompletar "pantalón táctico negro"
Confirmo: Agregar
Resultado: ✅ Cantidad incrementada (1 → 2 uds)

Escaneo: USGAHBO0EG006
Sistema: Primera vez, escribe descripción
Omito descripción: [Dejar vacío]
Resultado: ✅ Agregado sin descripción
```

---

## ✨ Ventajas del Sistema

1. **Rápido**: Escaneas y listo
2. **Inteligente**: Recuerda descripciones
3. **Flexible**: Descripción opcional
4. **Seguro**: No duplica items
5. **Profesional**: UI dark UESG

---

## 🆘 Contacto

¿Problemas o dudas?
Contacta al administrador del sistema.

---

**Sistema UESG - Versión 2.0**
*Escaneo Inteligente con Captura de Descripción*
