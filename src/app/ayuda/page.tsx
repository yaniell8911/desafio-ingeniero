"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cartas } from '@/data/duelData';
import Card from '@/components/Card';

export default function AyudaPage() {
  const [pestañaActiva, setPestañaActiva] = useState<'reglas' | 'cv' | 'cartas'>('reglas');

  useEffect(() => {
    const timer = setTimeout(() => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab === 'cv' || tab === 'cartas' || tab === 'reglas') {
        setPestañaActiva(tab);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="game-scene help-page h-dvh min-h-0 text-white p-3 sm:p-4 md:p-8 relative overflow-y-auto overscroll-y-contain">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Botón para volver al juego */}
        <Link href="/" className="inline-block mb-6 text-yellow-500 hover:text-yellow-400 font-bold transition-colors">
          ← Volver al Duelo
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-center mb-8 text-yellow-500">📖 Manual del Duelista</h1>

        {/* Pestañas */}
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          <button onClick={() => setPestañaActiva('reglas')} className={`px-6 py-2 rounded-t-lg font-bold transition-colors ${pestañaActiva === 'reglas' ? 'bg-yellow-600 text-black' : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700'}`}>
            ⚔️ Reglas
          </button>
          <button onClick={() => setPestañaActiva('cv')} className={`px-6 py-2 rounded-t-lg font-bold transition-colors ${pestañaActiva === 'cv' ? 'bg-yellow-600 text-black' : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700'}`}>
            📄 Sobre Mí
          </button>
          <button onClick={() => setPestañaActiva('cartas')} className={`px-6 py-2 rounded-t-lg font-bold transition-colors ${pestañaActiva === 'cartas' ? 'bg-yellow-600 text-black' : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700'}`}>
            🃏 Cartas
          </button>
        </div>

        {/* Contenido de las Pestañas */}
        <div className="bg-neutral-800 border border-neutral-700 rounded-b-xl p-3 sm:p-6 shadow-2xl min-h-[500px]">
          
          {/* PESTAÑA 1: REGLAS */}
          {pestañaActiva === 'reglas' && (
            <div className="space-y-6 text-gray-300">
              <h2 className="text-2xl font-bold text-white mb-4">Objetivo del Juego</h2>
              <p>
                Tu misión es resolver los <strong>problemas reales del ciclo de vida del software</strong> (retos de equipo, clientes exigentes y fallos técnicos) usando tus habilidades y experiencia. 
                El duelo termina si tu HP llega a 0 o si logras reducir a 0 la amenaza del oponente.
              </p>

              <h3 className="text-xl font-bold text-yellow-500 mt-6">Mecánicas de Turno</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Tienes <strong>20 segundos</strong> para elegir una carta o ceder. Si cedes o se agota el tiempo, el atacante te quita los HP indicados por el ATK del problema y muestra su mensaje; si sigues en pie, aparece otro problema. Al ceder, recibes una carta si sobrevives, tienes menos de 5 cartas y queda alguna en el mazo. Además, cada dos ataques del contrincante recibes una carta gratis si sigues en pie y tienes menos de 5 en la mano.</li>
                <li>
                  <strong>Acierto (tipo correcto):</strong> Si la habilidad de tu carta coincide con la debilidad del problema, reduces el HP del atacante en el ATK de la carta.
                  <span className="text-sm text-gray-300 mt-1 block"><strong>Acierto fuerte:</strong> si el ATK de la carta es igual o mayor que el del problema, no recibes daño de retorno. <strong>Acierto débil:</strong> si es menor, recibes solo la diferencia de ATK como retorno, sin penalización; se muestra en ámbar.</span>
                  <span className="text-sm text-gray-300 mt-1 block">Si ambos siguen en pie y tienes una carta de contraataque, puedes usarla o terminar tu turno. Si no juegas esa carta o el atacante sobrevive, responde con un mensaje, te quita 200 HP y aparece un problema nuevo.</span>
                </li>
                <li>
                  <strong>Ataque fallido (tipo incorrecto):</strong> No reduces el HP del atacante. Recibes como retorno la <strong>diferencia de ATK más un 10% del ATK del problema</strong>. Si sigues en pie, el atacante responde con su mensaje y te quita otros 200 HP antes del siguiente problema. Se muestra en terracota.
                </li>
              </ul>

              <h3 className="text-xl font-bold text-yellow-500 mt-6">Cartas Especiales (Soporte)</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Poción de Experiencia (🧪):</strong> Recupera los HP definidos por su efecto, sin superar el máximo de 4000. No provoca el ataque del contrincante y sigues con el mismo problema.</li>
                <li><strong>Documentación / Refactorización (📜):</strong> Supera el problema actual y pasa al siguiente sin recibir el ataque del contrincante.</li>
                <li><strong>Estudiar el Tema (📚):</strong> Te permite repasar antes de responder; evita el problema actual y pasa al siguiente sin recibir daño.</li>
                <li><strong>Reunión de Equipo (👥):</strong> Alinea al equipo y evita responder el problema en ese momento; pasa al siguiente sin recibir daño.</li>
                <li><strong>Contraataque Táctico (⚡):</strong> Después de un acierto, puedes jugar esta carta para restar su ATK al atacante una segunda vez. Si el atacante sobrevive, responderá con 200 HP de daño; si queda derrotado, ganas el duelo. También puedes terminar tu turno sin usarla.</li>
              </ul>

              <p className="text-sm text-gray-400 mt-4">Los mensajes de combate permanecen entre 5 y 10 segundos, según su longitud, para que puedas leerlos antes de que continúe el turno.</p>
            </div>
          )}

          {/* PESTAÑA 2: CV REDISEÑADO */}
          {pestañaActiva === 'cv' && (
            <div className="space-y-8">
              {/* Header */}
              <div className="text-center md:text-left">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-white mb-2">MSc. Yaniel Lázaro Aragón Barreda</h2>
                <p className="text-lg sm:text-xl text-yellow-500 font-bold">Ingeniero en Ciencias Informáticas</p>
                <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
                  <span className="bg-neutral-700 text-white px-3 py-1 rounded-full text-xs font-bold">DBA</span>
                  <span className="bg-neutral-700 text-white px-3 py-1 rounded-full text-xs font-bold">QA</span>
                  <span className="bg-neutral-700 text-white px-3 py-1 rounded-full text-xs font-bold">FA</span>
                </div>
                <p className="mt-4 text-gray-300 leading-relaxed max-w-3xl">
                  Más de 10 años de experiencia en el ciclo de vida del software. Especializado en transformar el caos en productos de calidad mediante la aplicación de metodologías ágiles, gestión de bases de datos y automatización de pruebas.
                </p>
              </div>

              {/* Experiencia */}
              <div>
                <h3 className="text-xl font-bold text-yellow-500 border-b border-neutral-600 pb-2 mb-4">💼 Experiencia Destacada</h3>
                <div className="space-y-4">
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-white font-bold text-lg">General Software Inc <span className="text-sm text-gray-400 font-normal">(2022 - Presente)</span></h4>
                    <p className="text-gray-300 text-sm mt-1">FA / QA para proyectos internacionales (Havana Club, AvanTur, Kahua). Levantamiento de requisitos, gestión de equipos de desarrollo y aseguramiento de calidad.</p>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-white font-bold text-lg">Universidad de las Ciencias Informáticas <span className="text-sm text-gray-400 font-normal">(2013 - 2022)</span></h4>
                    <p className="text-gray-300 text-sm mt-1">Profesor, Arquitecto en el Centro de Ideoinformática, Consultor de Bases de Datos y desarrollador de sistemas de monitoreo (Proxy Logs).</p>
                  </div>
                </div>
              </div>

              {/* Habilidades Técnicas */}
              <div>
                <h3 className="text-xl font-bold text-yellow-500 border-b border-neutral-600 pb-2 mb-4">⚙️ Habilidades Técnicas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-yellow-400 font-bold mb-2">Bases de Datos</h4>
                    <p className="text-sm text-gray-300">PostgreSQL, MySQL, MariaDB, MongoDB, SQLite.</p>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-yellow-400 font-bold mb-2">QA & Testing</h4>
                    <p className="text-sm text-gray-300">Playwright (TS), JMeter, Postman, Swagger, TestRail, ISTQB.</p>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-yellow-400 font-bold mb-2">Análisis de Datos</h4>
                    <p className="text-sm text-gray-300">Pentaho (Spoon), Power BI.</p>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-yellow-400 font-bold mb-2">DevOps & Backend</h4>
                    <p className="text-sm text-gray-300">Docker, Linux Bash, FastAPI, Symfony, Redis, Git.</p>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-yellow-400 font-bold mb-2">Gestión & CMS</h4>
                    <p className="text-sm text-gray-300">SCRUM, Kanban, Jira, Redmine, WordPress, Frappe/ERP.</p>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-lg border border-neutral-700">
                    <h4 className="text-yellow-400 font-bold mb-2">Certificaciones</h4>
                    <p className="text-sm text-gray-300">ISTQB Foundation Level, Scrum Foundation.</p>
                  </div>
                </div>
              </div>

              {/* Idiomas */}
              <div>
                <h3 className="text-xl font-bold text-yellow-500 border-b border-neutral-600 pb-2 mb-4">🌐 Idiomas</h3>
                <div className="flex gap-4">
                  <div className="bg-neutral-900/50 px-4 py-2 rounded-lg border border-neutral-700">
                    <span className="text-white font-bold">Español:</span> <span className="text-gray-300">Nativo</span>
                  </div>
                  <div className="bg-neutral-900/50 px-4 py-2 rounded-lg border border-neutral-700">
                    <span className="text-white font-bold">Inglés:</span> <span className="text-gray-300">Intermedio</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* PESTAÑA 3: CARTAS */}
          {pestañaActiva === 'cartas' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Mazo Completo ({cartas.length} Cartas)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 justify-items-center">
                {cartas.map((carta) => (
                  <div key={carta.id} className="scale-90 origin-top">
                    {/* Quitamos el disabled para que se vean a todo color */}
                    <Card carta={carta} onClick={() => {}} disabled={false} />
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
