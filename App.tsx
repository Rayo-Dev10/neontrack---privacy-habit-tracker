import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Bar, ComposedChart 
} from 'recharts';
import { Droplet, Activity, Download, Moon, Sun, CheckCircle2 } from 'lucide-react';

import { AppState, LogEntry, ChartDataPoint, SleepLog } from './types';
import { loadData, saveData } from './services/storage';
import NeonCard from './components/NeonCard';
import LikertScale from './components/LikertScale';

const App: React.FC = () => {
  // --- State ---
  const [state, setState] = useState<AppState>(loadData());
  const [waterInput, setWaterInput] = useState<string>('250');
  
  // Local state for Sleep inputs
  const [sleepHours, setSleepHours] = useState<string>('');
  const [sleepMinutes, setSleepMinutes] = useState<string>('');

  // --- Effects ---
  useEffect(() => {
    saveData(state);
  }, [state]);

  useEffect(() => {
    // Load today's sleep if exists
    const today = getTodayStr();
    const existing = state.sleepLogs.find(l => l.date === today);
    if (existing) {
      setSleepHours(existing.hours.toString());
      setSleepMinutes(existing.minutes.toString());
    }
  }, []);

  // --- Helpers ---
  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const addLog = (type: 'water' | 'urine' | 'stool' | 'masturbation') => {
    const newLog: LogEntry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      value: type === 'water' ? parseInt(waterInput) || 0 : 1
    };

    if (type === 'water' && newLog.value <= 0) return;

    setState(prev => ({
      ...prev,
      [`${type}Logs`]: [...prev[`${type}Logs` as keyof AppState] as LogEntry[], newLog]
    }));
  };

  const updateSleep = () => {
    const h = parseInt(sleepHours);
    const m = parseInt(sleepMinutes) || 0;
    if (isNaN(h)) return;

    const today = getTodayStr();
    setState(prev => {
      const filtered = prev.sleepLogs.filter(l => l.date !== today);
      return {
        ...prev,
        sleepLogs: [...filtered, { date: today, hours: h, minutes: m }]
      };
    });
  };

  const updateMood = (type: 'wake' | 'day', val: number) => {
    const today = getTodayStr();
    const key = type === 'wake' ? 'moodWakeLogs' : 'moodDayLogs';
    
    setState(prev => {
      const filtered = prev[key].filter(l => l.date !== today);
      return {
        ...prev,
        [key]: [...filtered, { date: today, value: val }]
      };
    });
  };

  const handleExport = () => {
    const allDates = new Set<string>();
    
    // Collect all dates
    [
      ...state.waterLogs, ...state.urineLogs, ...state.stoolLogs, ...state.masturbationLogs
    ].forEach(l => allDates.add(l.timestamp.split('T')[0]));
    
    [...state.sleepLogs, ...state.moodWakeLogs, ...state.moodDayLogs].forEach(l => allDates.add(l.date));

    const sortedDates = Array.from(allDates).sort().reverse();

    const header = [
      'Fecha', 
      'Agua (mL)', 
      'Micciones (Cant)', 
      'Deposiciones (Cant)', 
      'Masturbaciones (Cant)', 
      'Sueño (Horas)', 
      'Estado Despertar (1-10)', 
      'Estado Dia (1-10)'
    ];

    const rows = sortedDates.map(date => {
      const water = state.waterLogs
        .filter(l => l.timestamp.startsWith(date))
        .reduce((acc, curr) => acc + curr.value, 0);
      
      const urine = state.urineLogs.filter(l => l.timestamp.startsWith(date)).length;
      const stool = state.stoolLogs.filter(l => l.timestamp.startsWith(date)).length;
      const masturbation = state.masturbationLogs.filter(l => l.timestamp.startsWith(date)).length;
      
      const sleepEntry = state.sleepLogs.find(l => l.date === date);
      const sleepDecimal = sleepEntry ? (sleepEntry.hours + sleepEntry.minutes / 60).toFixed(2) : '';

      const moodWake = state.moodWakeLogs.find(l => l.date === date)?.value ?? '';
      const moodDay = state.moodDayLogs.find(l => l.date === date)?.value ?? '';

      return [date, water, urine, stool, masturbation, sleepDecimal, moodWake, moodDay].join('\t'); // Tab separated fits Excel better sometimes, but CSV is comma
    });

    const csvContent = [header.join(','), ...rows.map(r => r.replace(/\t/g, ','))].join('\n');
    
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Registro_Salud_${getTodayStr()}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Computed Data ---
  const todayWater = useMemo(() => {
    const today = getTodayStr();
    return state.waterLogs.filter(l => l.timestamp.startsWith(today)).reduce((a, b) => a + b.value, 0);
  }, [state.waterLogs]);

  const counts = useMemo(() => {
    const today = getTodayStr();
    return {
      urine: state.urineLogs.filter(l => l.timestamp.startsWith(today)).length,
      stool: state.stoolLogs.filter(l => l.timestamp.startsWith(today)).length,
      masturbation: state.masturbationLogs.filter(l => l.timestamp.startsWith(today)).length,
    };
  }, [state]);

  const currentMoods = useMemo(() => {
    const today = getTodayStr();
    return {
      wake: state.moodWakeLogs.find(l => l.date === today)?.value || null,
      day: state.moodDayLogs.find(l => l.date === today)?.value || null,
    };
  }, [state]);

  // Chart Data
  const chartData: ChartDataPoint[] = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }

    return days.map(dateStr => {
      const water = state.waterLogs.filter(l => l.timestamp.startsWith(dateStr)).reduce((a, b) => a + b.value, 0);
      const urine = state.urineLogs.filter(l => l.timestamp.startsWith(dateStr)).length;
      const stool = state.stoolLogs.filter(l => l.timestamp.startsWith(dateStr)).length;
      const masturbation = state.masturbationLogs.filter(l => l.timestamp.startsWith(dateStr)).length;
      
      const sleepEntry = state.sleepLogs.find(l => l.date === dateStr);
      const sleepHours = sleepEntry ? parseFloat((sleepEntry.hours + sleepEntry.minutes / 60).toFixed(1)) : null;

      return {
        name: dateStr.slice(5),
        fullDate: dateStr,
        water,
        urine,
        stool,
        masturbation,
        sleepHours,
        moodWake: state.moodWakeLogs.find(l => l.date === dateStr)?.value || null,
        moodDay: state.moodDayLogs.find(l => l.date === dateStr)?.value || null,
      };
    });
  }, [state]);

  // --- Render ---
  return (
    <div className="min-h-screen bg-dark-bg text-slate-300 font-sans pb-20 selection:bg-neon-blue/30">
      
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-dark-bg/80 backdrop-blur-md border-b border-slate-800 px-4 py-4 mb-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="text-neon-blue w-5 h-5" />
            <h1 className="text-lg font-bold text-white tracking-widest">
              OFFLINE<span className="text-neon-green">TRACKER</span>
            </h1>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-700 rounded text-xs font-bold text-slate-300 hover:text-neon-blue hover:border-neon-blue transition-all"
          >
            <Download className="w-3 h-3" />
            XLS
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 space-y-8">
        
        {/* Row 1: Water & Sleep */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <NeonCard variant="blue" title="Hidratación (mL)">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-4xl font-mono font-bold text-white">{todayWater}</span>
              <Droplet className="text-neon-blue w-6 h-6" />
            </div>
            <div className="flex gap-2">
              <input 
                type="number" 
                value={waterInput}
                onChange={(e) => setWaterInput(e.target.value)}
                className="w-24 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white font-mono text-center focus:border-neon-blue focus:outline-none"
              />
              <button onClick={() => addLog('water')} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded transition-colors uppercase text-sm">
                Registrar
              </button>
            </div>
          </NeonCard>

          <NeonCard title="Tiempo de Sueño">
             <div className="flex items-center justify-between mb-4">
                <div className="flex gap-2 items-end">
                   <div className="flex flex-col">
                      <label className="text-[10px] text-slate-500 uppercase font-bold">Horas</label>
                      <input 
                        type="number" 
                        value={sleepHours}
                        onChange={(e) => setSleepHours(e.target.value)}
                        placeholder="0"
                        className="w-16 bg-slate-900 border border-slate-700 rounded p-2 text-white text-xl font-mono text-center focus:border-white focus:outline-none"
                      />
                   </div>
                   <span className="text-slate-600 pb-2">:</span>
                   <div className="flex flex-col">
                      <label className="text-[10px] text-slate-500 uppercase font-bold">Min</label>
                      <input 
                        type="number" 
                        value={sleepMinutes}
                        onChange={(e) => setSleepMinutes(e.target.value)}
                        placeholder="00"
                        className="w-16 bg-slate-900 border border-slate-700 rounded p-2 text-white text-xl font-mono text-center focus:border-white focus:outline-none"
                      />
                   </div>
                </div>
                <button 
                  onClick={updateSleep}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-600 p-3 rounded-full text-white transition-all active:scale-95"
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
             </div>
             <p className="text-xs text-slate-500">Registra cuánto dormiste anoche.</p>
          </NeonCard>
        </div>

        {/* Row 2: Event Counters */}
        <div className="grid grid-cols-3 gap-4">
           {/* Micciones */}
           <button 
             onClick={() => addLog('urine')}
             className="bg-slate-900 border border-slate-800 hover:border-neon-blue/50 p-4 rounded-xl flex flex-col items-center gap-2 transition-all active:scale-95 group"
           >
             <span className="text-2xl font-mono font-bold text-white group-hover:text-neon-blue">{counts.urine}</span>
             <span className="text-[10px] uppercase tracking-widest text-slate-500">Micciones</span>
           </button>

           {/* Deposiciones */}
           <button 
             onClick={() => addLog('stool')}
             className="bg-slate-900 border border-slate-800 hover:border-neon-green/50 p-4 rounded-xl flex flex-col items-center gap-2 transition-all active:scale-95 group"
           >
             <span className="text-2xl font-mono font-bold text-white group-hover:text-neon-green">{counts.stool}</span>
             <span className="text-[10px] uppercase tracking-widest text-slate-500">Deposiciones</span>
           </button>

           {/* Masturbaciones */}
           <button 
             onClick={() => addLog('masturbation')}
             className="bg-slate-900 border border-slate-800 hover:border-neon-purple/50 p-4 rounded-xl flex flex-col items-center gap-2 transition-all active:scale-95 group"
           >
             <span className="text-2xl font-mono font-bold text-white group-hover:text-neon-purple">{counts.masturbation}</span>
             <span className="text-[10px] uppercase tracking-widest text-slate-500">Masturbación</span>
           </button>
        </div>

        {/* Row 3: Moods */}
        <NeonCard title="Registro Psicométrico Diario">
          <LikertScale 
            label="Estado al Despertar (Ánimo / Energía)" 
            color="orange" 
            value={currentMoods.wake} 
            onChange={(v) => updateMood('wake', v)}
          />
          <div className="border-t border-slate-800 my-6"></div>
          <LikertScale 
            label="Evaluación General del Día" 
            color="purple" 
            value={currentMoods.day} 
            onChange={(v) => updateMood('day', v)}
          />
        </NeonCard>

        {/* Row 4: Chart */}
        <NeonCard title="Dinámica Integral" className="min-h-[450px]">
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickMargin={10} />
                
                {/* Left Y Axis: Small Numbers (Mood, Counts, Sleep Hours) */}
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={10} axisLine={false} domain={[0, 12]} allowDecimals={false} />
                
                {/* Right Y Axis: Large Numbers (Water) */}
                <YAxis yAxisId="right" orientation="right" stroke="#00f3ff" fontSize={10} axisLine={false} unit="mL" />

                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f1115', border: '1px solid #334155' }}
                  labelStyle={{ color: '#94a3b8', marginBottom: '0.5rem' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px' }} />

                {/* Metrics */}
                <Bar yAxisId="right" dataKey="water" name="Agua" fill="#00f3ff" opacity={0.1} barSize={20} radius={[4, 4, 0, 0]} />
                
                <Line yAxisId="left" type="monotone" dataKey="sleepHours" name="Sueño (h)" stroke="#ffffff" strokeWidth={2} dot={{r:3}} />
                <Line yAxisId="left" type="stepAfter" dataKey="masturbation" name="Masturb." stroke="#bd00ff" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                
                <Line yAxisId="left" type="monotone" dataKey="moodWake" name="Ánimo Despertar" stroke="#f97316" strokeWidth={2} dot={false} />
                <Line yAxisId="left" type="monotone" dataKey="moodDay" name="Ánimo Día" stroke="#8b5cf6" strokeWidth={2} dot={false} />

              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex gap-4 justify-center text-[10px] text-slate-500 uppercase tracking-widest">
            <div className="flex items-center gap-1"><div className="w-2 h-2 bg-neon-blue/20"></div>Agua</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 bg-white"></div>Sueño</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 bg-orange-500"></div>Despertar</div>
          </div>
        </NeonCard>

      </main>
    </div>
  );
};

export default App;
