import React, { useEffect, useState } from 'react';
import { saveBook, getBook, updatePosition, clearBook } from '../services/db';
import type { Book } from '../types';

type StepResult = {
  name: string;
  status: 'pending' | 'ok' | 'error';
  detail?: string;
};

const initialSteps: StepResult[] = [
  { name: 'Limpiar la base (clearBook)', status: 'pending' },
  { name: 'Guardar libro (saveBook)', status: 'pending' },
  { name: 'Leer libro (getBook)', status: 'pending' },
  { name: 'Actualizar posición (updatePosition)', status: 'pending' },
  { name: 'Verificar posición (getBook)', status: 'pending' },
  { name: 'Borrar libro (clearBook)', status: 'pending' },
  { name: 'Confirmar borrado (getBook)', status: 'pending' },
];

const DbDiagnostics: React.FC = () => {
  const [steps, setSteps] = useState<StepResult[]>(initialSteps);
  const [running, setRunning] = useState(false);

  const setStep = (index: number, update: Partial<StepResult>) => {
    setSteps(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...update } as StepResult;
      return next;
    });
  };

  const run = async () => {
    setRunning(true);
    setSteps(initialSteps);
    try {
      // 0) Clear
      await clearBook();
      setStep(0, { status: 'ok' });

      // 1) Save
      const sample: Book = { id: 1, name: 'Libro de Prueba', text: 'Hola mundo. Segunda frase.', position: 0 };
      await saveBook(sample);
      setStep(1, { status: 'ok' });

      // 2) Get
      const b1 = await getBook();
      if (b1 && b1.name === sample.name && b1.text === sample.text && b1.position === 0) {
        setStep(2, { status: 'ok', detail: `Leído: ${b1.name}, posición ${b1.position}` });
      } else {
        throw new Error('Lectura inicial no coincide con lo guardado');
      }

      // 3) Update position
      await updatePosition(1);
      setStep(3, { status: 'ok' });

      // 4) Verify position
      const b2 = await getBook();
      if (b2 && b2.position === 1) {
        setStep(4, { status: 'ok', detail: `Posición actual: ${b2.position}` });
      } else {
        throw new Error('La posición no se actualizó correctamente');
      }

      // 5) Clear again
      await clearBook();
      setStep(5, { status: 'ok' });

      // 6) Confirm cleared
      const b3 = await getBook();
      if (!b3) {
        setStep(6, { status: 'ok', detail: 'No hay libro guardado' });
      } else {
        throw new Error('El borrado no se reflejó, todavía existe un libro');
      }
    } catch (e: any) {
      // Mark the first pending step as error with details
      const idx = steps.findIndex(s => s.status === 'pending');
      setStep(idx === -1 ? steps.length - 1 : idx, { status: 'error', detail: e?.message || String(e) });
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    // Ejecutar automáticamente al montar
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 p-6">
      <h1 className="text-2xl font-bold mb-4">Diagnóstico de IndexedDB (Dexie)</h1>
      <p className="mb-6 text-sm text-gray-400">Pruebas automáticas de las funciones: clearBook, saveBook, getBook, updatePosition.</p>

      <button
        onClick={run}
        disabled={running}
        className={`mb-6 px-4 py-2 rounded ${running ? 'bg-gray-700 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white font-semibold`}
      >
        {running ? 'Ejecutando…' : 'Repetir pruebas'}
      </button>

      <ul className="space-y-2">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start justify-between bg-gray-800 p-3 rounded">
            <span>{s.name}</span>
            <span className={
              s.status === 'ok' ? 'text-green-400' : s.status === 'error' ? 'text-red-400' : 'text-yellow-300'
            }>
              {s.status.toUpperCase()}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 text-sm text-gray-400">
        {steps.map((s, i) => s.detail ? (
          <div key={`d-${i}`}>• {s.detail}</div>
        ) : null)}
      </div>
    </div>
  );
};

export default DbDiagnostics;