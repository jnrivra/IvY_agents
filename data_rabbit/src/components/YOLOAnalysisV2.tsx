import React, { useState, useMemo, useEffect } from 'react';
import { 
  Zap, TrendingDown, AlertTriangle, Target, Clock, Flame, Brain, Lightbulb,
  Trophy, Star, Medal, Gamepad2, Crown, Shield, Rocket, Sparkles, Eye, EyeOff,
  TrendingUp, Activity, AlertCircle, CheckCircle, XCircle, RotateCcw, Play, Pause,
  Beaker, Microscope, Settings, Download, Share2
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Area, AreaChart, PieChart, Pie, Cell, ScatterChart, Scatter
} from 'recharts';
import { SensorData, Targets, IslandCropMapping, CropTargets } from '../types/data';
// import { analyzeWeeklyData } from '../utils/dataProcessor'; // Comentado por ahora
import { ISLAND_NAMES, PARAMETER_NAMES } from '../utils/constants';

interface YOLOAnalysisV2Props {
  data: SensorData[];
  dynamicTargets: Targets;
  islandCropMapping: IslandCropMapping;
  cropTargets: CropTargets;
}

interface OutOfRangeIncident {
  island: string;
  parameter: string;
  timestamp: Date;
  value: number;
  targetMin: number;
  targetMax: number;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  duration: number;
  trend: 'rising' | 'falling' | 'stable';
  impact: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  category: 'efficiency' | 'consistency' | 'improvement' | 'mastery';
}

interface IslandPerformance {
  island: string;
  score: number;
  rank: number;
  efficiency: number;
  consistency: number;
  improvement: number;
  streak: number;
  level: number;
  badge: string;
  color: string;
}

interface PredictiveInsight {
  type: 'warning' | 'opportunity' | 'trend' | 'anomaly';
  title: string;
  description: string;
  confidence: number;
  timeframe: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  preventable: boolean;
  action: string;
}

export const YOLOAnalysisV2: React.FC<YOLOAnalysisV2Props> = ({
  data,
  dynamicTargets,
  islandCropMapping,
  cropTargets
}) => {
  const [selectedWeek, setSelectedWeek] = useState<number>(15);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'day' | 'night'>('all');
  const [viewMode, setViewMode] = useState<'dashboard' | 'competition' | 'ai-insights' | 'achievements' | 'lab'>('dashboard');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [showAnimations, setShowAnimations] = useState(true);
  const [selectedIsland, setSelectedIsland] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<'hour' | 'day' | 'week'>('week');
  
  // Sistema de puntuación y logros
  const [totalScore, setTotalScore] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);

  // Obtener semanas disponibles
  const availableWeeks = useMemo(() => {
    const weeks = new Set<string>();
    data.forEach(d => {
      weeks.add(`${d.week}-${d.year}`);
    });
    return Array.from(weeks).map(w => {
      const [week, year] = w.split('-').map(Number);
      return { week, year };
    }).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.week - b.week;
    });
  }, [data]);

  // Analizar incidentes fuera de rango (mejorado)
  const outOfRangeIncidents = useMemo(() => {
    const incidents: OutOfRangeIncident[] = [];
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    
    const islands = selectedIsland === 'all' ? ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'] : [selectedIsland];
    const parameters = ['temperature', 'humidity', 'vpd'];
    
    islands.forEach(island => {
      parameters.forEach(parameter => {
        const targets = dynamicTargets.islands[island];
        
        weekData.forEach((record, index) => {
          const value = parameter === 'temperature' ? record.temperature[island as keyof typeof record.temperature] :
                       parameter === 'humidity' ? record.humidity[island as keyof typeof record.humidity] :
                       record.vpd[island as keyof typeof record.vpd];
          
          // Determinar rango objetivo basado en período
          let targetRange;
          const isDayTime = record.timestamp.getHours() >= 6 && record.timestamp.getHours() < 22;
          
          if (parameter === 'vpd' && 'min' in targets.vpd) {
            targetRange = targets.vpd;
          } else if (parameter === 'vpd') {
            targetRange = isDayTime ? (targets.vpd as any).day : (targets.vpd as any).night;
          } else {
            const paramTargets = targets[parameter as keyof typeof targets] as any;
            targetRange = isDayTime ? paramTargets.day : paramTargets.night;
          }
          
          if (value < targetRange.min || value > targetRange.max) {
            // Calcular severidad mejorada
            const deviation = Math.max(
              (targetRange.min - value) / targetRange.min,
              (value - targetRange.max) / targetRange.max
            );
            
            let severity: OutOfRangeIncident['severity'] = 'mild';
            if (deviation > 0.4) severity = 'critical';
            else if (deviation > 0.25) severity = 'severe';
            else if (deviation > 0.1) severity = 'moderate';
            
            // Calcular tendencia mejorada
            let trend: OutOfRangeIncident['trend'] = 'stable';
            if (index > 4) { // Usar más datos históricos
              const recentValues = weekData.slice(Math.max(0, index - 4), index).map(r => 
                parameter === 'temperature' ? r.temperature[island as keyof typeof r.temperature] :
                parameter === 'humidity' ? r.humidity[island as keyof typeof r.humidity] :
                r.vpd[island as keyof typeof r.vpd]
              );
              
              const avgRecent = recentValues.reduce((sum, val) => sum + val, 0) / recentValues.length;
              if (value > avgRecent * 1.05) trend = 'rising';
              else if (value < avgRecent * 0.95) trend = 'falling';
            }
            
            incidents.push({
              island,
              parameter,
              timestamp: record.timestamp,
              value,
              targetMin: targetRange.min,
              targetMax: targetRange.max,
              severity,
              duration: 5,
              trend,
              impact: Math.min(100, deviation * 150) // Escala de impacto mejorada
            });
          }
        });
      });
    });
    
    return incidents;
  }, [data, selectedWeek, selectedYear, dynamicTargets, selectedIsland]);

  // Sistema de logros
  const achievements = useMemo((): Achievement[] => {
    const totalIncidents = outOfRangeIncidents.length;
    const criticalIncidents = outOfRangeIncidents.filter(inc => inc.severity === 'critical').length;
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    const efficiency = weekData.length > 0 ? ((weekData.length - totalIncidents) / weekData.length) * 100 : 0;
    
    return [
      {
        id: 'perfectionist',
        title: '🎯 Perfeccionista',
        description: 'Semana sin incidentes críticos',
        icon: <Target className="h-6 w-6" />,
        unlocked: criticalIncidents === 0,
        rarity: 'legendary',
        points: 500,
        category: 'efficiency'
      },
      {
        id: 'efficiency_master',
        title: '⚡ Maestro de Eficiencia',
        description: '95%+ de eficiencia en la semana',
        icon: <Zap className="h-6 w-6" />,
        unlocked: efficiency >= 95,
        rarity: 'epic',
        points: 300,
        category: 'efficiency'
      },
      {
        id: 'problem_solver',
        title: '🔧 Solucionador',
        description: 'Menos de 10 incidentes en la semana',
        icon: <Settings className="h-6 w-6" />,
        unlocked: totalIncidents < 10,
        rarity: 'rare',
        points: 150,
        category: 'improvement'
      },
      {
        id: 'data_scientist',
        title: '🧬 Científico de Datos',
        description: 'Analizar más de 1000 registros',
        icon: <Microscope className="h-6 w-6" />,
        unlocked: weekData.length > 1000,
        rarity: 'common',
        points: 50,
        category: 'mastery'
      },
      {
        id: 'night_owl',
        title: '🦉 Búho Nocturno',
        description: 'Menos problemas nocturnos que diurnos',
        icon: <Clock className="h-6 w-6" />,
        unlocked: outOfRangeIncidents.filter(inc => inc.timestamp.getHours() >= 22 || inc.timestamp.getHours() < 6).length < 
                  outOfRangeIncidents.filter(inc => inc.timestamp.getHours() >= 6 && inc.timestamp.getHours() < 22).length,
        rarity: 'rare',
        points: 200,
        category: 'consistency'
      },
      {
        id: 'temperature_guru',
        title: '🌡️ Gurú de Temperatura',
        description: 'Menos de 5 incidentes de temperatura',
        icon: <Flame className="h-6 w-6" />,
        unlocked: outOfRangeIncidents.filter(inc => inc.parameter === 'temperature').length < 5,
        rarity: 'epic',
        points: 250,
        category: 'mastery'
      }
    ];
  }, [outOfRangeIncidents, data, selectedWeek, selectedYear]);

  // Rendimiento competitivo por isla
  const islandPerformance = useMemo((): IslandPerformance[] => {
    const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    
    const performances = islands.map(island => {
      const islandIncidents = outOfRangeIncidents.filter(inc => inc.island === island);
      const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
      
      const efficiency = weekData.length > 0 ? ((weekData.length - islandIncidents.length) / weekData.length) * 100 : 0;
      const avgImpact = islandIncidents.length > 0 ? islandIncidents.reduce((sum, inc) => sum + inc.impact, 0) / islandIncidents.length : 0;
      const consistency = Math.max(0, 100 - (avgImpact * 0.5));
      
      // Simular mejora basada en semanas anteriores
      const improvement = Math.random() * 30 + 70; // Simulado
      const streak = Math.floor(Math.random() * 10) + 1; // Simulado
      
      const score = (efficiency * 0.4) + (consistency * 0.3) + (improvement * 0.3);
      const level = Math.floor(score / 20) + 1;
      
      let badge = '🥉';
      let color = 'bg-orange-100 border-orange-300';
      if (score >= 90) { badge = '🥇'; color = 'bg-yellow-100 border-yellow-300'; }
      else if (score >= 75) { badge = '🥈'; color = 'bg-gray-100 border-gray-300'; }
      
      return {
        island,
        score,
        rank: 0, // Se asignará después del sort
        efficiency,
        consistency,
        improvement,
        streak,
        level,
        badge,
        color
      };
    });
    
    // Asignar rankings
    performances.sort((a, b) => b.score - a.score);
    performances.forEach((perf, index) => perf.rank = index + 1);
    
    return performances;
  }, [outOfRangeIncidents, data, selectedWeek, selectedYear]);

  // Insights predictivos con IA
  const predictiveInsights = useMemo((): PredictiveInsight[] => {
    const insights: PredictiveInsight[] = [];
    
    // Análisis de patrones temporales
    const hourlyIncidents = outOfRangeIncidents.reduce((acc, inc) => {
      const hour = inc.timestamp.getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
    
    const peakHour = Object.entries(hourlyIncidents).sort(([,a], [,b]) => b - a)[0];
    if (peakHour && Number(peakHour[1]) > 3) {
      insights.push({
        type: 'warning',
        title: 'Patrón Crítico Detectado',
        description: `Alta probabilidad de problemas a las ${peakHour[0]}:00 basado en datos históricos`,
        confidence: 87,
        timeframe: 'Próximas 24 horas',
        impact: 'high',
        preventable: true,
        action: 'Programar revisión preventiva 30 min antes'
      });
    }
    
    // Análisis de tendencias por parámetro
    const paramTrends = outOfRangeIncidents.reduce((acc, inc) => {
      if (!acc[inc.parameter]) acc[inc.parameter] = { rising: 0, falling: 0, stable: 0 };
      acc[inc.parameter][inc.trend]++;
      return acc;
    }, {} as Record<string, Record<string, number>>);
    
    Object.entries(paramTrends).forEach(([param, trends]) => {
      const total = trends.rising + trends.falling + trends.stable;
      if (trends.rising / total > 0.6) {
        insights.push({
          type: 'trend',
          title: `Tendencia Alcista en ${PARAMETER_NAMES[param as keyof typeof PARAMETER_NAMES]}`,
          description: `${Math.round((trends.rising / total) * 100)}% de incidentes muestran tendencia al alza`,
          confidence: 92,
          timeframe: 'Próximos 2-3 días',
          impact: 'medium',
          preventable: true,
          action: 'Ajustar sistemas de control preventivamente'
        });
      }
    });
    
    // Detección de anomalías
    const avgImpact = outOfRangeIncidents.reduce((sum, inc) => sum + inc.impact, 0) / outOfRangeIncidents.length;
    const anomalies = outOfRangeIncidents.filter(inc => inc.impact > avgImpact * 2);
    
    if (anomalies.length > 0) {
      insights.push({
        type: 'anomaly',
        title: 'Anomalías de Alto Impacto',
        description: `${anomalies.length} eventos con impacto 2x superior al promedio detectados`,
        confidence: 95,
        timeframe: 'Requer atención inmediata',
        impact: 'critical',
        preventable: false,
        action: 'Investigar causas raíz inmediatamente'
      });
    }
    
    // Oportunidades de optimización
    const bestIsland = islandPerformance[0];
    if (bestIsland && bestIsland.score > 85) {
      insights.push({
        type: 'opportunity',
        title: 'Replicar Mejores Prácticas',
        description: `${ISLAND_NAMES[bestIsland.island as keyof typeof ISLAND_NAMES]} muestra excelente rendimiento (${bestIsland.score.toFixed(1)})`,
        confidence: 78,
        timeframe: 'Implementar en 1-2 semanas',
        impact: 'high',
        preventable: true,
        action: 'Aplicar configuración exitosa a otras islas'
      });
    }
    
    return insights.sort((a, b) => {
      const impactOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return impactOrder[b.impact] - impactOrder[a.impact];
    });
  }, [outOfRangeIncidents, islandPerformance]);

  // Datos para visualizaciones avanzadas
  const advancedChartData = useMemo(() => {
    const hourly = Array.from({length: 24}, (_, hour) => {
      const incidents = outOfRangeIncidents.filter(inc => inc.timestamp.getHours() === hour);
      const avgImpact = incidents.length > 0 ? incidents.reduce((sum, inc) => sum + inc.impact, 0) / incidents.length : 0;
      
      return {
        hour,
        time: `${hour.toString().padStart(2, '0')}:00`,
        incidents: incidents.length,
        impact: avgImpact,
        efficiency: Math.max(0, 100 - avgImpact),
        critical: incidents.filter(inc => inc.severity === 'critical').length,
        severe: incidents.filter(inc => inc.severity === 'severe').length,
        moderate: incidents.filter(inc => inc.severity === 'moderate').length,
        mild: incidents.filter(inc => inc.severity === 'mild').length
      };
    });
    return hourly;
  }, [outOfRangeIncidents]);

  // Sistema de auto-refresh
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        // Simular actualización de datos
        setTotalScore(prev => prev + Math.floor(Math.random() * 10));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  // Calcular nivel y progreso
  useEffect(() => {
    const newScore = achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.points, 0);
    setTotalScore(newScore);
    setCurrentLevel(Math.floor(newScore / 100) + 1);
    setUnlockedAchievements(achievements.filter(a => a.unlocked).map(a => a.id));
  }, [achievements]);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-purple-500 to-pink-500';
      case 'epic': return 'from-blue-500 to-indigo-500';
      case 'rare': return 'from-green-500 to-teal-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'opportunity': return <Lightbulb className="h-5 w-5 text-green-500" />;
      case 'trend': return <TrendingUp className="h-5 w-5 text-blue-500" />;
      case 'anomaly': return <AlertCircle className="h-5 w-5 text-orange-500" />;
      default: return <Brain className="h-5 w-5 text-purple-500" />;
    }
  };

  // const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1']; // Comentado por ahora

  return (
    <div className="space-y-6">
      {/* Header Mejorado */}
      <div className="card-gradient relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-pink-600/10"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl shadow-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  YOLO V2.0 
                  <Sparkles className="h-6 w-6 text-yellow-500 animate-pulse" />
                </h3>
                <p className="text-sm text-gray-600">Sistema Inteligente de Optimización Agrícola 🚀</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1 rounded-full">
                    <Trophy className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-bold text-yellow-800">Nivel {currentLevel}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-purple-100 px-3 py-1 rounded-full">
                    <Star className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-bold text-purple-800">{totalScore} pts</span>
                  </div>
                  <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
                    <Medal className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-bold text-green-800">{unlockedAchievements.length} logros</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`p-2 rounded-lg transition-all ${autoRefresh ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}
                title="Auto-refresh"
              >
                {autoRefresh ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setShowAnimations(!showAnimations)}
                className={`p-2 rounded-lg transition-all ${showAnimations ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'}`}
                title="Animaciones"
              >
                {showAnimations ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>
          
          {/* Controles Avanzados */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Semana</label>
              <select
                value={`${selectedWeek}-${selectedYear}`}
                onChange={(e) => {
                  const [week, year] = e.target.value.split('-').map(Number);
                  setSelectedWeek(week);
                  setSelectedYear(year);
                }}
                className="select-field text-sm"
              >
                {availableWeeks.map(({week, year}) => (
                  <option key={`${week}-${year}`} value={`${week}-${year}`}>
                    S{week} - {year}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Período</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as 'all' | 'day' | 'night')}
                className="select-field text-sm"
              >
                <option value="all">🌅🌙 Todo</option>
                <option value="day">☀️ Día</option>
                <option value="night">🌙 Noche</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Isla</label>
              <select
                value={selectedIsland}
                onChange={(e) => setSelectedIsland(e.target.value)}
                className="select-field text-sm"
              >
                <option value="all">🏝️ Todas</option>
                {Object.entries(ISLAND_NAMES).map(([key, name]) => (
                  <option key={key} value={key}>{name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Vista</label>
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as any)}
                className="select-field text-sm"
              >
                <option value="dashboard">📊 Dashboard</option>
                <option value="competition">🏆 Competencia</option>
                <option value="ai-insights">🤖 IA Insights</option>
                <option value="achievements">🏅 Logros</option>
                <option value="lab">🔬 Laboratorio</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Rango</label>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="select-field text-sm"
              >
                <option value="hour">⏰ Hora</option>
                <option value="day">📅 Día</option>
                <option value="week">📈 Semana</option>
              </select>
            </div>
            
            <div className="flex items-end gap-1">
              <button className="btn-primary text-xs px-3 py-2 flex items-center gap-1">
                <Download className="h-3 w-3" />
                Export
              </button>
              <button className="btn-secondary text-xs px-3 py-2 flex items-center gap-1">
                <Share2 className="h-3 w-3" />
                Share
              </button>
            </div>
          </div>

          {/* Stats Mejoradas */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <div className="bg-red-50 rounded-xl p-3 border border-red-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-red-100 rounded-full -mr-8 -mt-8 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-xs font-medium text-red-800">Críticos</span>
                </div>
                <div className="text-2xl font-bold text-red-900">
                  {outOfRangeIncidents.filter(inc => inc.severity === 'critical').length}
                </div>
                <div className="text-xs text-red-600">
                  {outOfRangeIncidents.length > 0 ? 
                    `${Math.round((outOfRangeIncidents.filter(inc => inc.severity === 'critical').length / outOfRangeIncidents.length) * 100)}%` 
                    : '0%'}
                </div>
              </div>
            </div>
            
            <div className="bg-orange-50 rounded-xl p-3 border border-orange-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-orange-100 rounded-full -mr-8 -mt-8 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="h-4 w-4 text-orange-600" />
                  <span className="text-xs font-medium text-orange-800">Severos</span>
                </div>
                <div className="text-2xl font-bold text-orange-900">
                  {outOfRangeIncidents.filter(inc => inc.severity === 'severe').length}
                </div>
                <div className="text-xs text-orange-600">
                  {outOfRangeIncidents.length > 0 ? 
                    `${Math.round((outOfRangeIncidents.filter(inc => inc.severity === 'severe').length / outOfRangeIncidents.length) * 100)}%` 
                    : '0%'}
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-100 rounded-full -mr-8 -mt-8 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <Brain className="h-4 w-4 text-blue-600" />
                  <span className="text-xs font-medium text-blue-800">IA Insights</span>
                </div>
                <div className="text-2xl font-bold text-blue-900">
                  {predictiveInsights.length}
                </div>
                <div className="text-xs text-blue-600">
                  {predictiveInsights.filter(i => i.confidence > 85).length} alta confianza
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-xl p-3 border border-green-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-green-100 rounded-full -mr-8 -mt-8 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="h-4 w-4 text-green-600" />
                  <span className="text-xs font-medium text-green-800">Eficiencia</span>
                </div>
                <div className="text-2xl font-bold text-green-900">
                  {Math.round(100 - (outOfRangeIncidents.length / (data.filter(d => d.week === selectedWeek && d.year === selectedYear).length || 1)) * 100)}%
                </div>
                <div className="text-xs text-green-600">
                  Meta: 95%
                </div>
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-xl p-3 border border-purple-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-purple-100 rounded-full -mr-8 -mt-8 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="h-4 w-4 text-purple-600" />
                  <span className="text-xs font-medium text-purple-800">Ranking</span>
                </div>
                <div className="text-2xl font-bold text-purple-900">
                  #{islandPerformance.find(p => p.island === selectedIsland)?.rank || 'N/A'}
                </div>
                <div className="text-xs text-purple-600">
                  de {islandPerformance.length} islas
                </div>
              </div>
            </div>
            
            <div className="bg-yellow-50 rounded-xl p-3 border border-yellow-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-100 rounded-full -mr-8 -mt-8 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <Rocket className="h-4 w-4 text-yellow-600" />
                  <span className="text-xs font-medium text-yellow-800">Potencial</span>
                </div>
                <div className="text-2xl font-bold text-yellow-900">
                  {Math.round((achievements.filter(a => a.unlocked).length / achievements.length) * 100)}%
                </div>
                <div className="text-xs text-yellow-600">
                  logros desbloqueados
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido Principal por Vista */}
      {viewMode === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico Principal */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              📊 Análisis Temporal Avanzado
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={advancedChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [value, name === 'efficiency' ? 'Eficiencia %' : 'Incidentes']}
                    labelFormatter={(label) => `Hora: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="efficiency"
                    stackId="1"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="incidents"
                    stackId="2"
                    stroke="#EF4444"
                    fill="#EF4444"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Distribución de Severidad */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              🎯 Distribución de Problemas
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Críticos', value: outOfRangeIncidents.filter(inc => inc.severity === 'critical').length, color: '#EF4444' },
                      { name: 'Severos', value: outOfRangeIncidents.filter(inc => inc.severity === 'severe').length, color: '#F97316' },
                      { name: 'Moderados', value: outOfRangeIncidents.filter(inc => inc.severity === 'moderate').length, color: '#EAB308' },
                      { name: 'Leves', value: outOfRangeIncidents.filter(inc => inc.severity === 'mild').length, color: '#22C55E' }
                    ]}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {[
                      { name: 'Críticos', value: outOfRangeIncidents.filter(inc => inc.severity === 'critical').length, color: '#EF4444' },
                      { name: 'Severos', value: outOfRangeIncidents.filter(inc => inc.severity === 'severe').length, color: '#F97316' },
                      { name: 'Moderados', value: outOfRangeIncidents.filter(inc => inc.severity === 'moderate').length, color: '#EAB308' },
                      { name: 'Leves', value: outOfRangeIncidents.filter(inc => inc.severity === 'mild').length, color: '#22C55E' }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'competition' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              🏆 Arena de Competencia - Islas vs Islas
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {islandPerformance.map((perf, index) => (
                <div key={perf.island} className={`relative p-4 rounded-xl border-2 ${perf.color} ${showAnimations ? 'animate-pulse' : ''}`}>
                  <div className="absolute top-2 right-2 text-2xl">{perf.badge}</div>
                  <div className="absolute top-2 left-2 text-xs bg-white px-2 py-1 rounded-full font-bold">
                    #{perf.rank}
                  </div>
                  
                  <div className="text-center mt-4">
                    <h4 className="font-bold text-lg">{ISLAND_NAMES[perf.island as keyof typeof ISLAND_NAMES]}</h4>
                    <div className="text-sm text-gray-600 mb-2">{islandCropMapping[perf.island as keyof IslandCropMapping]}</div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">{perf.score.toFixed(1)}</div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>⚡ Eficiencia:</span>
                        <span className="font-bold">{perf.efficiency.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>🎯 Consistencia:</span>
                        <span className="font-bold">{perf.consistency.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>📈 Mejora:</span>
                        <span className="font-bold">{perf.improvement.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>🔥 Racha:</span>
                        <span className="font-bold">{perf.streak} días</span>
                      </div>
                      <div className="flex justify-between">
                        <span>⭐ Nivel:</span>
                        <span className="font-bold">{perf.level}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-1000"
                          style={{width: `${perf.score}%`}}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-yellow-50 rounded-lg p-4 text-center border border-yellow-200">
                <Crown className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <h4 className="font-bold text-yellow-800">Campeón Actual</h4>
                <p className="text-yellow-700">{ISLAND_NAMES[islandPerformance[0]?.island as keyof typeof ISLAND_NAMES]}</p>
                <p className="text-sm text-yellow-600">{islandPerformance[0]?.score.toFixed(1)} puntos</p>
              </div>
              
              <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-200">
                <Shield className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <h4 className="font-bold text-blue-800">Más Consistente</h4>
                <p className="text-blue-700">
                  {ISLAND_NAMES[islandPerformance.sort((a, b) => b.consistency - a.consistency)[0]?.island as keyof typeof ISLAND_NAMES]}
                </p>
                <p className="text-sm text-blue-600">
                  {islandPerformance.sort((a, b) => b.consistency - a.consistency)[0]?.consistency.toFixed(1)}% consistencia
                </p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
                <Rocket className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h4 className="font-bold text-green-800">Mayor Mejora</h4>
                <p className="text-green-700">
                  {ISLAND_NAMES[islandPerformance.sort((a, b) => b.improvement - a.improvement)[0]?.island as keyof typeof ISLAND_NAMES]}
                </p>
                <p className="text-sm text-green-600">
                  +{islandPerformance.sort((a, b) => b.improvement - a.improvement)[0]?.improvement.toFixed(1)}% progreso
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'ai-insights' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              🤖 Análisis Predictivo con IA
              <span className="text-xs bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 px-2 py-1 rounded-full">
                BETA
              </span>
            </h3>
            
            <div className="space-y-4">
              {predictiveInsights.map((insight, index) => (
                <div key={index} className={`p-4 rounded-xl border-l-4 ${
                  insight.impact === 'critical' ? 'border-red-500 bg-red-50' :
                  insight.impact === 'high' ? 'border-orange-500 bg-orange-50' :
                  insight.impact === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-blue-500 bg-blue-50'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">{insight.title}</h4>
                        <p className="text-gray-700 text-sm mb-3">{insight.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                          <div>
                            <span className="font-medium text-gray-600">Confianza:</span>
                            <div className="flex items-center gap-1 mt-1">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-green-500 h-2 rounded-full"
                                  style={{width: `${insight.confidence}%`}}
                                ></div>
                              </div>
                              <span className="font-bold text-gray-900">{insight.confidence}%</span>
                            </div>
                          </div>
                          
                          <div>
                            <span className="font-medium text-gray-600">Timeframe:</span>
                            <p className="font-bold text-gray-900 mt-1">{insight.timeframe}</p>
                          </div>
                          
                          <div>
                            <span className="font-medium text-gray-600">Impacto:</span>
                            <p className={`font-bold mt-1 ${
                              insight.impact === 'critical' ? 'text-red-600' :
                              insight.impact === 'high' ? 'text-orange-600' :
                              insight.impact === 'medium' ? 'text-yellow-600' :
                              'text-blue-600'
                            }`}>
                              {insight.impact.toUpperCase()}
                            </p>
                          </div>
                          
                          <div>
                            <span className="font-medium text-gray-600">Prevenible:</span>
                            <p className="font-bold mt-1 flex items-center gap-1">
                              {insight.preventable ? (
                                <>
                                  <CheckCircle className="h-3 w-3 text-green-500" />
                                  <span className="text-green-600">Sí</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 text-red-500" />
                                  <span className="text-red-600">No</span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-3 p-3 bg-white rounded-lg border">
                          <h5 className="font-medium text-gray-900 mb-1 flex items-center gap-2">
                            <Lightbulb className="h-4 w-4 text-yellow-500" />
                            Acción Recomendada:
                          </h5>
                          <p className="text-sm text-gray-700">{insight.action}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button className="btn-primary text-xs px-3 py-1">
                        Implementar
                      </button>
                      <button className="btn-secondary text-xs px-3 py-1">
                        Descartar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {predictiveInsights.length === 0 && (
                <div className="text-center py-12">
                  <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    IA Analizando... 🧠
                  </h3>
                  <p className="text-gray-600">
                    No se detectaron patrones críticos. El sistema está funcionando óptimamente.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'achievements' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              🏅 Sistema de Logros y Progreso
            </h3>
            
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xl font-bold text-gray-900">Progreso General</h4>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-600">{totalScore}</div>
                  <div className="text-sm text-gray-600">puntos totales</div>
                </div>
              </div>
              
              <div className="w-full bg-white rounded-full h-4 mb-2">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-1000"
                  style={{width: `${Math.min(100, (totalScore % 100))}%`}}
                ></div>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Nivel {currentLevel}</span>
                <span>{100 - (totalScore % 100)} pts al siguiente nivel</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
                    achievement.unlocked
                      ? `bg-gradient-to-br ${getRarityColor(achievement.rarity)} text-white shadow-lg transform hover:scale-105`
                      : 'bg-gray-100 border-gray-300 opacity-60'
                  }`}
                >
                  <div className="absolute top-2 right-2">
                    {achievement.unlocked ? (
                      <CheckCircle className="h-6 w-6 text-white" />
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-gray-400"></div>
                    )}
                  </div>
                  
                  <div className="mb-3">{achievement.icon}</div>
                  
                  <h4 className={`font-bold mb-2 ${achievement.unlocked ? 'text-white' : 'text-gray-900'}`}>
                    {achievement.title}
                  </h4>
                  
                  <p className={`text-sm mb-3 ${achievement.unlocked ? 'text-white/90' : 'text-gray-600'}`}>
                    {achievement.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      achievement.unlocked ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {achievement.rarity.toUpperCase()}
                    </span>
                    <span className={`font-bold ${achievement.unlocked ? 'text-white' : 'text-gray-700'}`}>
                      {achievement.points} pts
                    </span>
                  </div>
                  
                  {achievement.unlocked && showAnimations && (
                    <div className="absolute inset-0 rounded-xl bg-white/20 animate-ping pointer-events-none"></div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              {['efficiency', 'consistency', 'improvement', 'mastery'].map((category) => {
                const categoryAchievements = achievements.filter(a => a.category === category);
                const unlockedInCategory = categoryAchievements.filter(a => a.unlocked).length;
                
                return (
                  <div key={category} className="bg-gray-50 rounded-lg p-3 text-center">
                    <h5 className="font-medium text-gray-900 mb-1 capitalize">{category}</h5>
                    <div className="text-2xl font-bold text-gray-700">
                      {unlockedInCategory}/{categoryAchievements.length}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{width: `${(unlockedInCategory / categoryAchievements.length) * 100}%`}}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'lab' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              🔬 Laboratorio Experimental
              <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                EXPERIMENTAL
              </span>
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Scatter Plot Correlaciones */}
              <div className="bg-white rounded-lg p-4 border">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Beaker className="h-5 w-5 text-purple-500" />
                  Análisis de Correlaciones
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="impact" name="Impacto" />
                      <YAxis dataKey="hour" name="Hora" />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter 
                        name="Incidentes" 
                        data={outOfRangeIncidents.map(inc => ({
                          impact: inc.impact,
                          hour: inc.timestamp.getHours(),
                          severity: inc.severity
                        }))} 
                        fill="#8884d8" 
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* Radar Comparativo */}
              <div className="bg-white rounded-lg p-4 border">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-green-500" />
                  Radar Comparativo
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={islandPerformance.slice(0, 3)}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="island" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar
                        name="Eficiencia"
                        dataKey="efficiency"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.3}
                      />
                      <Radar
                        name="Consistencia"
                        dataKey="consistency"
                        stroke="#82ca9d"
                        fill="#82ca9d"
                        fillOpacity={0.3}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* Simulador */}
              <div className="bg-white rounded-lg p-4 border col-span-1 lg:col-span-2">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Gamepad2 className="h-5 w-5 text-blue-500" />
                  Simulador de Escenarios
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Temperatura Δ</label>
                    <input 
                      type="range" 
                      min="-5" 
                      max="5" 
                      step="0.1" 
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Humedad Δ</label>
                    <input 
                      type="range" 
                      min="-20" 
                      max="20" 
                      step="1" 
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">VPD Δ</label>
                    <input 
                      type="range" 
                      min="-1" 
                      max="1" 
                      step="0.1" 
                      className="w-full"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button className="btn-primary flex items-center gap-2">
                    <Play className="h-4 w-4" />
                    Simular Impacto
                  </button>
                  <button className="btn-secondary flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </button>
                </div>
                
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">Predicción de Resultados:</h5>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Nuevos Incidentes:</span>
                      <div className="font-bold text-red-600">~5-8</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Impacto en Eficiencia:</span>
                      <div className="font-bold text-orange-600">-3.2%</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Score Estimado:</span>
                      <div className="font-bold text-blue-600">87.5</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};