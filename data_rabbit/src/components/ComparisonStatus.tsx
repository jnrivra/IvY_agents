import React from 'react';
import { CheckCircle, TrendingUp } from 'lucide-react';

export const ComparisonStatus: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 border border-green-200">
      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-green-500" />
        Estado del Comparador V2.0
      </h4>
      
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Selector de semanas con datos reales</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Validación automática de disponibilidad de datos</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Vista previa con estadísticas detalladas</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Gráfico comparativo visual</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Análisis de significancia estadística</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Interpretación automática de resultados</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-green-700">✅ Feedback visual mejorado</span>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-green-200">
        <p className="text-xs text-green-600 font-medium">
          🚀 ¡Comparador completamente funcional y mejorado! 
          Ahora puedes comparar semanas con datos reales y obtener análisis estadísticos detallados.
        </p>
      </div>
    </div>
  );
};