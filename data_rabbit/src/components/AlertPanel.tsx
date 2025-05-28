import React from 'react';
import { AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { AlertStatus } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AlertPanelProps {
  alerts: AlertStatus[];
}

export const AlertPanel: React.FC<AlertPanelProps> = ({ alerts }) => {
  const criticalAlerts = alerts.filter(alert => alert.status === 'critical');
  const warningAlerts = alerts.filter(alert => alert.status === 'warning');

  const getAlertIcon = (status: AlertStatus['status']) => {
    switch (status) {
      case 'critical':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  const getAlertBgColor = (status: AlertStatus['status']) => {
    switch (status) {
      case 'critical':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-green-50 border-green-200';
    }
  };

  const renderAlert = (alert: AlertStatus, index: number) => (
    <div
      key={index}
      className={`p-4 rounded-lg border ${getAlertBgColor(alert.status)} mb-3`}
    >
      <div className="flex items-start space-x-3">
        {getAlertIcon(alert.status)}
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900">
              {ISLAND_NAMES[alert.island as keyof typeof ISLAND_NAMES]}
            </span>
            <span className="text-sm text-gray-500">-</span>
            <span className="text-sm font-medium text-gray-700">
              {PARAMETER_NAMES[alert.parameter as keyof typeof PARAMETER_NAMES]}
            </span>
          </div>
          
          <div className="text-sm text-gray-600 space-y-1">
            <div>
              <span className="font-medium">Valor actual:</span> {alert.currentValue}
              {UNITS[alert.parameter as keyof typeof UNITS]}
            </div>
            <div>
              <span className="font-medium">Rango objetivo:</span> {alert.targetRange.min} - {alert.targetRange.max}
              {UNITS[alert.parameter as keyof typeof UNITS]}
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>{format(alert.timestamp, 'HH:mm', { locale: es })}</span>
              <span className="text-xs">
                ({alert.isDayTime ? 'Día' : 'Noche'})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (alerts.length === 0) {
    return (
      <div className="card">
        <div className="flex items-center space-x-3 p-4">
          <CheckCircle className="h-6 w-6 text-green-500" />
          <div>
            <h3 className="text-lg font-semibold text-green-900">
              Todo en orden
            </h3>
            <p className="text-sm text-green-600">
              Todos los parámetros están dentro de los rangos objetivo
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Resumen de alertas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <XCircle className="h-6 w-6 text-red-500" />
            <div>
              <p className="text-sm font-medium text-red-900">Críticas</p>
              <p className="text-2xl font-bold text-red-600">{criticalAlerts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-6 w-6 text-yellow-500" />
            <div>
              <p className="text-sm font-medium text-yellow-900">Advertencias</p>
              <p className="text-2xl font-bold text-yellow-600">{warningAlerts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Clock className="h-6 w-6 text-blue-500" />
            <div>
              <p className="text-sm font-medium text-blue-900">Total</p>
              <p className="text-2xl font-bold text-blue-600">{alerts.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de alertas críticas */}
      {criticalAlerts.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-red-900 mb-4">
            Alertas Críticas
          </h3>
          {criticalAlerts.map(renderAlert)}
        </div>
      )}

      {/* Lista de advertencias */}
      {warningAlerts.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-yellow-900 mb-4">
            Advertencias
          </h3>
          {warningAlerts.map(renderAlert)}
        </div>
      )}
    </div>
  );
};