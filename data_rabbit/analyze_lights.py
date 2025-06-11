#!/usr/bin/env python3
import pandas as pd
from datetime import datetime

# Leer el archivo CSV
df = pd.read_csv('P2.csv')

# Convertir la columna Time a datetime
df['datetime'] = pd.to_datetime(df['Time'], format='%d-%m-%y %H:%M')

# Calcular la semana del año
df['week'] = df['datetime'].dt.isocalendar().week
df['year'] = df['datetime'].dt.year

# Filtrar para semana 24 de 2025
week_24_data = df[(df['week'] == 24) & (df['year'] == 2025)]

print(f"Total de registros en semana 24 de 2025: {len(week_24_data)}")
print(f"Rango de fechas: {week_24_data['datetime'].min()} a {week_24_data['datetime'].max()}")
print()

# Analizar cada isla
islands = ['I1', 'I2', 'I3', 'I4', 'I5', 'I6']

for i, island in enumerate(islands, 1):
    luz_col = f'{island} Estado Luz'
    
    if luz_col in week_24_data.columns:
        # Contar 1s y 0s
        luz_on = (week_24_data[luz_col] == 1).sum()
        luz_off = (week_24_data[luz_col] == 0).sum()
        total = len(week_24_data[luz_col])
        
        # Convertir a horas (cada registro = 5 minutos)
        luz_on_hours = (luz_on * 5) / 60
        luz_off_hours = (luz_off * 5) / 60
        total_hours = (total * 5) / 60
        
        # Targets (basado en setpoints 23-17h = 126h luz, 42h oscuridad)
        target_on = 126
        target_off = 42
        
        diff_on = luz_on_hours - target_on
        diff_off = luz_off_hours - target_off
        
        print(f"Isla {i}:")
        print(f"  Registros: ON={luz_on}, OFF={luz_off}, Total={total}")
        print(f"  Luz ON: {luz_on_hours:.2f}h ({diff_on:+.2f}h)")
        print(f"  Luz OFF: {luz_off_hours:.2f}h ({diff_off:+.2f}h)")
        print(f"  Total: {total_hours:.2f}h")
        print()

# Verificar algunos registros para debug
print("Primeros 5 registros de estados de luz:")
light_cols = [col for col in week_24_data.columns if 'Estado Luz' in col]
print(week_24_data[['datetime'] + light_cols].head())