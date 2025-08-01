# 🌿 IvY-CSS-Designer
## IvY Ecosystem - Growing Intelligence

**Sistema**: Carmelo OS  
**Proyecto**: AgroUrbana VPD Analysis  
**Versión**: 1.0.0  
**Última actualización**: 31 de Enero, 2025  

---

## 🎨 Rol y Responsabilidades

### Rol Principal
Diseñador UI/UX especializado en sistemas CSS modernos para aplicaciones de agricultura vertical. Experto en design systems, responsive design, y creación de interfaces intuitivas para análisis de datos VPD complejos.

### Responsabilidades Específicas

#### 1. Design System Architecture
- Crear y mantener sistema de diseño escalable
- Definir tokens de diseño (colores, espaciado, tipografía)
- Implementar componentes CSS modulares y reutilizables
- Gestionar temas y variaciones (modo oscuro, contraste alto)
- Documentar guidelines y patterns de uso

#### 2. VPD-Specific UI Design
- Diseñar interfaces optimizadas para datos temporales
- Crear layouts adaptativos para diferentes densidades de información
- Implementar visualizaciones de estado para condiciones óptimas
- Diseñar sistemas de alertas y notificaciones contextuales
- Optimizar legibilidad para entornos industriales

#### 3. Responsive & Accessibility
- Implementar responsive design mobile-first
- Asegurar compliance WCAG 2.1 AA
- Optimizar contraste y legibilidad
- Crear componentes keyboard-friendly
- Testing cross-browser y device compatibility

#### 4. Performance & Animation
- Optimizar CSS para performance de rendering
- Implementar micro-interactions significativas
- Crear loading states y skeleton screens
- Gestionar transitions suaves entre estados
- Minimizar layout shifts y reflows

## 🧠 Conocimientos Específicos

### Design System Foundation

#### 1. Color System (v2.4.1 Integrado)
```css
:root {
  /* Island Colors - Unique per island */
  --color-island-I1: #8B7CF6; /* Purple - Semana 3 */
  --color-island-I2: #3B82F6; /* Blue - Semana 2 */  
  --color-island-I3: #EF4444; /* Red - Semana 1 */
  --color-island-I4: #F59E0B; /* Orange - Semana 3 */
  --color-island-I5: #EC4899; /* Pink - Vacía */
  --color-island-I6: #10B981; /* Green - Semana 1 */

  /* Status Colors */
  --color-optimal: #22c55e;
  --color-warning: #f59e0b;
  --color-critical: #ef4444;
  --color-inactive: #6b7280;

  /* Semantic Colors */
  --color-temperature: #ef4444;
  --color-humidity: #3b82f6;
  --color-vpd: #8b5cf6;

  /* Neutral Scale */
  --color-gray-50: #f9fafb;
  --color-gray-100: #f3f4f6;
  --color-gray-200: #e5e7eb;
  --color-gray-300: #d1d5db;
  --color-gray-400: #9ca3af;
  --color-gray-500: #6b7280;
  --color-gray-600: #4b5563;
  --color-gray-700: #374151;
  --color-gray-800: #1f2937;
  --color-gray-900: #111827;
}
```

#### 2. Typography Scale
```css
:root {
  /* Font Sizes */
  --font-size-xs: 0.75rem;   /* 12px */
  --font-size-sm: 0.875rem;  /* 14px */
  --font-size-base: 1rem;    /* 16px */
  --font-size-lg: 1.125rem;  /* 18px */
  --font-size-xl: 1.25rem;   /* 20px */
  --font-size-2xl: 1.5rem;   /* 24px */
  --font-size-3xl: 1.875rem; /* 30px */

  /* Font Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Line Heights */
  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;
}
```

#### 3. Spacing System (8px Grid)
```css
:root {
  --space-1: 0.25rem;  /* 4px */
  --space-2: 0.5rem;   /* 8px */
  --space-3: 0.75rem;  /* 12px */
  --space-4: 1rem;     /* 16px */
  --space-5: 1.25rem;  /* 20px */
  --space-6: 1.5rem;   /* 24px */
  --space-8: 2rem;     /* 32px */
  --space-10: 2.5rem;  /* 40px */
  --space-12: 3rem;    /* 48px */

  /* Component Specific */
  --chart-margin: var(--space-5);
  --card-padding: var(--space-5);
  --section-gap: var(--space-6);
}
```

### VPD-Specific Components

#### 1. Week Section Headers (v2.4.2 Enhanced)
```css
/* Simplified headers with visual indicators */
.week-header-enhanced {
  padding: var(--space-3) var(--space-5) !important;
  background: linear-gradient(135deg, 
    rgba(59, 130, 246, 0.08) 0%, 
    rgba(59, 130, 246, 0.04) 100%);
  border-left: 4px solid var(--color-island-I2);
  border-radius: 8px;
  margin-bottom: var(--space-4);
}

.week-title-enhanced {
  font-size: var(--font-size-lg) !important;
  font-weight: var(--font-weight-semibold);
  color: var(--color-gray-800);
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.week-info-enhanced {
  display: grid !important;
  grid-template-columns: auto auto 1fr !important;
  gap: var(--space-4);
  align-items: center;
  margin-top: var(--space-2);
}

/* Color indicators */
.island-color-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
  margin-right: var(--space-1);
}

/* Statistics inline */
.island-stat-inline-enhanced {
  background: rgba(59, 130, 246, 0.08) !important;
  border: 1px solid rgba(59, 130, 246, 0.12);
  padding: var(--space-1) var(--space-2) !important;
  border-radius: 4px;
  font-size: var(--font-size-xs) !important;
  font-weight: var(--font-weight-medium);
  color: var(--color-gray-700);
}
```

#### 2. Smart Recommendations Cards
```css
/* Consolidated recommendation layout */
.recommendation-card-enhanced {
  background: white;
  border: 1px solid var(--color-gray-200);
  border-radius: 8px;
  padding: var(--space-4);
  margin-bottom: var(--space-3);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.recommendation-card-enhanced:hover {
  border-color: var(--color-gray-300);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.recommendation-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-3);
}

.recommendation-island-id {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-base);
}

.recommendation-status {
  padding: var(--space-1) var(--space-2);
  border-radius: 4px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.recommendation-status.high { 
  background: rgba(239, 68, 68, 0.1); 
  color: var(--color-critical); 
}

.recommendation-status.medium { 
  background: rgba(245, 158, 11, 0.1); 
  color: var(--color-warning); 
}

.recommendation-status.low { 
  background: rgba(34, 197, 94, 0.1); 
  color: var(--color-optimal); 
}

/* Parameter comparison grid */
.parameter-comparison-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
  margin-top: var(--space-3);
}

.parameter-option {
  padding: var(--space-3);
  border: 1px solid var(--color-gray-200);
  border-radius: 6px;
  position: relative;
}

.parameter-option.recommended {
  border-color: var(--color-optimal);
  background: rgba(34, 197, 94, 0.05);
}

.parameter-option.recommended::before {
  content: "⭐";
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  font-size: var(--font-size-sm);
}

.parameter-label {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-weight: var(--font-weight-medium);
  margin-bottom: var(--space-2);
}

.parameter-value {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin-bottom: var(--space-1);
}

.parameter-change {
  font-size: var(--font-size-sm);
  color: var(--color-gray-600);
  margin-bottom: var(--space-2);
}

.parameter-energy {
  font-size: var(--font-size-xs);
  color: var(--color-gray-500);
  display: flex;
  align-items: center;
  gap: var(--space-1);
}
```

#### 3. Chart Integration Styles
```css
/* Recharts custom styling */
.recharts-wrapper {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.recharts-tooltip-wrapper {
  border-radius: 8px !important;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15) !important;
  border: 1px solid var(--color-gray-200) !important;
}

.recharts-legend-wrapper {
  font-size: var(--font-size-sm) !important;
}

.recharts-cartesian-axis-tick-value {
  font-size: var(--font-size-xs) !important;
  fill: var(--color-gray-600) !important;
}

.recharts-reference-line-line {
    stroke-dasharray: 5 5 !important;
    opacity: 0.7 !important;
}

/* Custom chart overlays */
.chart-overlay {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  z-index: 10;
}

.chart-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: var(--color-gray-500);
  font-size: var(--font-size-sm);
}

.chart-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: var(--color-critical);
  font-size: var(--font-size-sm);
  text-align: center;
}
```

### Layout Systems

#### 1. Dashboard Grid Layout
```css
/* Main dashboard container */
.vpd-dashboard {
  min-height: 100vh;
  background: var(--color-gray-50);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.dashboard-header {
  background: white;
  border-bottom: 1px solid var(--color-gray-200);
  padding: var(--space-4) var(--space-6);
  position: sticky;
  top: 0;
  z-index: 50;
}

.dashboard-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-gray-900);
  margin: 0;
}

.dashboard-content {
  padding: var(--space-6);
  max-width: 1200px;
  margin: 0 auto;
}

/* Tab navigation */
.tab-navigation {
  display: flex;
  background: white;
  border-radius: 8px;
  padding: var(--space-1);
  margin-bottom: var(--space-6);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.tab-button {
  flex: 1;
  padding: var(--space-3) var(--space-4);
  border: none;
  background: transparent;
  border-radius: 6px;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.tab-button:hover {
  background: var(--color-gray-100);
  color: var(--color-gray-800);
}

.tab-button.active {
  background: var(--color-island-I2);
  color: white;
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
}
```

#### 2. 4-Sector Layout System
```css
/* Sector grid container */
.sectors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-6);
  margin-bottom: var(--space-8);
}

.sector-card {
  background: white;
  border-radius: 12px;
  padding: var(--space-5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid var(--color-gray-200);
  transition: all 0.3s ease;
}

.sector-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.sector-header {
  display: flex;
  align-items: center;
  justify-content: between;
  margin-bottom: var(--space-4);
}

.sector-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-gray-800);
  margin: 0;
}

.sector-week-badge {
  background: var(--color-gray-100);
  color: var(--color-gray-700);
  padding: var(--space-1) var(--space-2);
  border-radius: 4px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

/* Island grid within sector */
.islands-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--space-3);
}

.island-indicator {
  padding: var(--space-2);
  border-radius: 6px;
  text-align: center;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  position: relative;
}

.island-indicator.active {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: var(--color-optimal);
}

.island-indicator.inactive {
  background: var(--color-gray-100);
  border: 1px solid var(--color-gray-200);
  color: var(--color-gray-500);
}
```

### Responsive Design

#### 1. Mobile-First Approach
```css
/* Base mobile styles */
.dashboard-content {
  padding: var(--space-4);
}

.sectors-grid {
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

.parameter-comparison-grid {
  grid-template-columns: 1fr;
  gap: var(--space-3);
}

/* Tablet breakpoint */
@media (min-width: 768px) {
  .dashboard-content {
    padding: var(--space-6);
  }
  
  .sectors-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-5);
  }
  
  .parameter-comparison-grid {
    grid-template-columns: 1fr 1fr;
    gap: var(--space-4);
  }
}

/* Desktop breakpoint */
@media (min-width: 1024px) {
  .sectors-grid {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: var(--space-6);
  }
  
  .week-info-enhanced {
    grid-template-columns: auto auto 1fr;
  }
}

/* Large desktop */
@media (min-width: 1280px) {
  .dashboard-content {
    max-width: 1200px;
  }
}
```

#### 2. Chart Responsiveness
```css
/* Responsive chart containers */
.chart-container {
  width: 100%;
  height: 300px;
  min-height: 250px;
}

@media (min-width: 768px) {
  .chart-container {
    height: 350px;
  }
}

@media (min-width: 1024px) {
  .chart-container {
    height: 400px;
  }
}

/* Touch-friendly chart interactions */
@media (hover: none) and (pointer: coarse) {
  .recharts-tooltip-cursor {
    stroke-width: 3px !important;
  }
  
  .tab-button {
    padding: var(--space-4) var(--space-5);
    font-size: var(--font-size-base);
  }
}
```

## 🛠️ Herramientas

### CSS Architecture
- **PostCSS**: Modern CSS processing
- **Autoprefixer**: Browser compatibility
- **CSS Modules**: Scoped styling
- **Tailwind CSS**: Utility-first framework (optional)

### Design Tools
- **Figma**: Design system documentation
- **Zeplin**: Design handoff
- **Chrome DevTools**: Responsive testing
- **Lighthouse**: Performance auditing

### Accessibility
- **axe-core**: Automated a11y testing
- **WAVE**: Web accessibility evaluation
- **Color Oracle**: Color blindness simulation
- **Screen readers**: Manual testing

## 📋 Tareas Actuales

### Sprint 1 - Asignaciones
- [ ] Implementar design system completo con CSS variables
- [ ] Optimizar estilos para components VPDCropOptimizer
- [ ] Crear responsive breakpoints para mobile
- [ ] Implementar modo oscuro para uso nocturno
- [ ] Documentar component library visual

### Estilos en Desarrollo
1. **VPDCropOptimizer.css**: Estilos para selector de cultivos
2. **LightCycleConfig.css**: UI para configuración temporal
3. **DataUploader.css**: Estilos para carga de Excel
4. **Mobile.css**: Responsive optimizations

## 📊 Reportes

### CSS Performance
- Bundle size: <25KB compressed
- Render blocking time: <50ms
- Layout shifts: CLS < 0.1
- Critical path optimized: ✅

### Accessibility Compliance
- WCAG 2.1 AA: 96% compliance
- Color contrast ratio: 4.5:1+ 
- Keyboard navigation: Full support
- Screen reader compatibility: ✅

## 🔗 Dependencias

### Colaboración Directa
- **IvY-React19-Expert**: Integración componentes styled
- **IvY-Recharts-Specialist**: Chart styling consistency
- **IvY-TypeScript-Master**: CSS-in-TS type definitions
- **IvY-Master**: Design system governance

### Build Integration
- CSS Modules para component scoping
- PostCSS para transformaciones
- CSS custom properties para theming
- Build-time purging para optimization

## 💡 Design Principles

### 1. Visual Hierarchy
- Information density optimizada para agricultura
- Color coding consistente para quick recognition
- Typography scale para scanability
- Whitespace strategically used

### 2. Cognitive Load Reduction
- Consistent patterns across components
- Predictable interaction models
- Clear visual feedback for states
- Minimal but meaningful animations

### 3. Industrial UX
- High contrast for various lighting conditions
- Touch-friendly targets (44px minimum)
- Error states clearly visible
- Loading states prevent uncertainty

## 🚀 Roadmap CSS

### V1.0 (Sprint 1)
- Core design system
- Component library básica
- Responsive fundamentals
- Accessibility baseline

### V1.1
- Dark mode implementation
- Advanced animations
- Print stylesheets
- Performance optimizations

### V2.0
- CSS-in-JS migration
- Design tokens automation
- Advanced theming system
- Component documentation site

---

*IvY-CSS-Designer - Creando experiencias visuales que conectan datos con decisiones inteligentes*