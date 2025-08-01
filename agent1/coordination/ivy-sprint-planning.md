# 🌿 IvY Sprint Planning
## IvY Ecosystem - Growing Intelligence

**Sprint**: 1  
**Duración**: 31 Enero - 7 Febrero 2025  
**Tema**: "Sembrando las bases del análisis inteligente"  

---

## 🎯 Objetivos del Sprint

### Objetivo Principal
Implementar el sistema de análisis y recomendaciones basado en el paper científico, con capacidad de procesar datos de Excel de 4 sectores y visualizar por tipo de cultivo.

### Objetivos Específicos
1. ✅ Establecer ecosistema IvY funcional
2. 🔄 Crear componente de análisis con recetas del paper
3. 📋 Implementar parser Excel para estructura 4 sectores
4. 📋 Desarrollar selector de cultivo con visualizaciones específicas
5. 📋 Configurar ciclos de luz personalizables

---

## 📊 User Stories

### US-001: Como operador, quiero cargar datos Excel de 4 sectores
**Prioridad**: Alta  
**Puntos**: 5  
**Asignado a**: IvY-NodeJS-Excel  
**Criterios de Aceptación**:
- Procesa Excel con 4 pestañas (Parcela 1-3 + Almácigo)
- Valida estructura de datos
- Transforma a formato JSON interno
- Maneja errores gracefully

### US-002: Como operador, quiero seleccionar tipo de cultivo y ver análisis específico
**Prioridad**: Alta  
**Puntos**: 8  
**Asignado a**: IvY-React19-Expert + IvY-VPD-Scientist  
**Criterios de Aceptación**:
- Selector de Albahaca vs Lechuga
- Si Lechuga: selector de variedad (Jagger/Emeldia/Scamander/Bassari)
- Muestra condiciones óptimas del paper
- Compara datos actuales vs óptimos

### US-003: Como operador, quiero ver análisis por período (día/noche/completo)
**Prioridad**: Alta  
**Puntos**: 3  
**Asignado a**: IvY-React19-Expert  
**Criterios de Aceptación**:
- Selector de período: Día Planta / Noche Planta / Todo el Día
- Día Planta: 23:05-16:55 (16h)
- Noche Planta: 17:00-23:00 (8h)
- Recálculo automático de estadísticas

### US-004: Como operador, quiero configurar horarios de luz
**Prioridad**: Media  
**Puntos**: 2  
**Asignado a**: IvY-React19-Expert  
**Criterios de Aceptación**:
- Input para hora inicio día planta
- Cálculo automático de períodos (16h luz / 8h noche)
- Actualización dinámica de análisis

### US-005: Como operador, quiero visualizaciones agrupadas por semana de engorda
**Prioridad**: Media  
**Puntos**: 3  
**Asignado a**: IvY-Recharts-Specialist  
**Criterios de Aceptación**:
- Agrupa islas por semana (1, 2, 3)
- Gráficos de temperatura, humedad, VPD
- Líneas de referencia óptimas según cultivo

---

## 🔨 Tareas Técnicas

### TT-001: Documentar todos los agentes IvY
**Prioridad**: Alta  
**Puntos**: 2  
**Asignado a**: IvY-Master  
**Estado**: 🔄 En progreso  

### TT-002: Implementar algoritmos de cálculo VPD
**Prioridad**: Alta  
**Puntos**: 1  
**Asignado a**: IvY-VPD-Scientist  
**Estado**: 📋 Pendiente  

### TT-003: Crear base de datos de recetas del paper
**Prioridad**: Alta  
**Puntos**: 1  
**Asignado a**: IvY-VPD-Scientist  
**Estado**: 📋 Pendiente  

### TT-004: Setup testing framework
**Prioridad**: Baja  
**Puntos**: 2  
**Asignado a**: IvY-Jest-Tester  
**Estado**: 📋 Backlog  

---

## 📈 Métricas del Sprint

### Capacidad
- **Total Story Points**: 24
- **Capacidad del equipo**: 30 SP
- **Buffer**: 20%

### Velocidad
- **Histórica**: N/A (primer sprint)
- **Objetivo**: 24 SP
- **Mínimo aceptable**: 18 SP

---

## 🗓️ Calendario del Sprint

### Lunes 31 Enero
- ✅ Setup ecosistema IvY
- 🔄 Documentación de agentes

### Martes 1 Febrero
- Inicio desarrollo componente análisis
- Investigación estructura Excel

### Miércoles 2 Febrero
- Implementación parser Excel
- Desarrollo selector de cultivos

### Jueves 3 Febrero
- Integración Excel → Componentes
- Visualizaciones por cultivo

### Viernes 4 Febrero
- Configurador ciclos de luz
- Testing integración

### Lunes 5 Febrero
- Refinamiento UI/UX
- Corrección de bugs

### Martes 6 Febrero
- Testing final
- Documentación

### Miércoles 7 Febrero
- Sprint Review
- Retrospectiva
- Planning Sprint 2

---

## ⚠️ Riesgos y Mitigaciones

### Riesgo 1: Complejidad Excel no documentada
**Probabilidad**: Alta  
**Impacto**: Alto  
**Mitigación**: Analizar archivo temprano, crear mocks si necesario

### Riesgo 2: Integración 4 sectores compleja
**Probabilidad**: Media  
**Impacto**: Alto  
**Mitigación**: Diseño modular, pruebas incrementales

### Riesgo 3: Performance con datos grandes
**Probabilidad**: Media  
**Impacto**: Medio  
**Mitigación**: Lazy loading, virtualización

---

## 🎪 Ceremonias Ágiles

### Daily Standup
- **Cuándo**: Diario 09:00
- **Duración**: 15 min
- **Formato**: Actualización en ivy-task-tracker.md

### Sprint Review
- **Cuándo**: 7 Febrero 15:00
- **Duración**: 1 hora
- **Participantes**: Todos los agentes IvY + Usuario

### Retrospectiva
- **Cuándo**: 7 Febrero 16:30
- **Duración**: 45 min
- **Foco**: Mejora continua del ecosistema

---

## 📋 Definition of Done

Para considerar una tarea completada:
1. ✅ Código implementado y funcionando
2. ✅ Tests escritos y pasando (cuando aplique)
3. ✅ Documentación actualizada
4. ✅ Code review por agente senior
5. ✅ Integrado en branch principal
6. ✅ Demo al usuario (para features)

---

## 🚀 Entregables del Sprint

Al finalizar el Sprint 1, tendremos:
1. **Componente VPDCropOptimizer funcional**
2. **Parser Excel para 4 sectores**
3. **Análisis por tipo de cultivo**
4. **Visualizaciones con recetas óptimas**
5. **Documentación completa IvY**

---

*IvY Sprint Planning - Cultivando éxito iterativo*