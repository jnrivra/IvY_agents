# Rabbit Data - Sistema de Monitoreo de Cultivo Vertical

Aplicación web para monitorear y analizar datos de cultivo vertical hidropónico.

## Características

- Visualización de datos en tiempo real
- Configuración de targets ambientales
- Monitoreo de parámetros clave:
  - Temperatura
  - Humedad
  - CO2
  - pH
  - EC
  - VPD

## Tecnologías

- React
- TypeScript
- IndexedDB
- Plotly.js

## Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/jnrivra/RabbitData.git
```

2. Instalar dependencias:
```bash
cd rabbit-data
npm install
```

3. Iniciar la aplicación:
```bash
npm start
```

## Uso

1. Cargar archivo CSV con datos del sistema
2. Visualizar datos en formato de tabla
3. Configurar targets ambientales para cada espacio
4. Monitorear desviaciones de los rangos óptimos

## Estructura del Proyecto

- `/src/components`: Componentes de React
- `/src/services`: Servicios para procesamiento de datos
- `/src/types`: Definiciones de tipos TypeScript
- `/src/App.css`: Estilos de la aplicación
