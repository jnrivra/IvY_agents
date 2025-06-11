#!/bin/bash

echo "Análisis de Luces - Semana 24 de 2025 (7-13 abril)"
echo "=================================================="

# Extraer datos de la semana 24
grep "07-04-25\|08-04-25\|09-04-25\|10-04-25\|11-04-25\|12-04-25\|13-04-25" P2.csv > week24.csv

total_records=$(wc -l < week24.csv)
echo "Total de registros: $total_records"
echo "Cada registro = 5 minutos"
echo "Total de tiempo: $(echo "scale=2; $total_records * 5 / 60" | bc) horas"
echo ""

# Analizar cada isla
for island in {1..6}; do
    echo "=== ISLA $island ==="
    
    # Obtener columna de estado de luz (columna 20+island-1)
    col_num=$((19 + $island))
    
    # Contar 1s y 0s
    luz_on=$(cut -d',' -f$col_num week24.csv | grep -c "1")
    luz_off=$(cut -d',' -f$col_num week24.csv | grep -c "0")
    
    # Convertir a horas (5 minutos por registro)
    luz_on_hours=$(echo "scale=2; $luz_on * 5 / 60" | bc)
    luz_off_hours=$(echo "scale=2; $luz_off * 5 / 60" | bc)
    
    # Calcular diferencias con target (126h ON, 42h OFF)
    diff_on=$(echo "scale=2; $luz_on_hours - 126" | bc)
    diff_off=$(echo "scale=2; $luz_off_hours - 42" | bc)
    
    echo "Registros ON: $luz_on"
    echo "Registros OFF: $luz_off"
    echo "Luz ON: ${luz_on_hours}h (${diff_on}h)"
    echo "Luz OFF: ${luz_off_hours}h (${diff_off}h)"
    echo ""
done

# Limpiar archivo temporal
rm week24.csv