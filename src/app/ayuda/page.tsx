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
          Ir a Inicio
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
            <div className="rules-content space-y-6 text-gray-300">
              <section className="rules-intro">
                <h2 className="text-2xl font-bold text-white">Objetivo</h2>
                <p className="mt-2">Resuelve problemas usando una carta del tipo indicado. Ganas si reduces a 0 los HP del atacante; pierdes si tus HP llegan a 0.</p>
              </section>

              <section aria-labelledby="flujo-turno-titulo">
                <h3 id="flujo-turno-titulo" className="text-xl font-bold mt-6">Tu turno, en 4 pasos</h3>
                <ol className="rules-steps">
                  <li><span>01</span><strong>Elige</strong><small>Tienes 20 segundos.</small></li>
                  <li><span>02</span><strong>Compara</strong><small>Tipo de habilidad y ATK.</small></li>
                  <li><span>03</span><strong>Resuelve</strong><small>Mira el resultado del golpe.</small></li>
                  <li><span>04</span><strong>Continúa</strong><small>Nuevo problema o fin del duelo.</small></li>
                </ol>
              </section>

              <section aria-labelledby="resultados-ataque-titulo">
                <h3 id="resultados-ataque-titulo" className="text-xl font-bold mt-6">¿Qué pasa al atacar?</h3>
                <div className="rules-outcomes">
                  <article className="rules-outcome rules-outcome-strong">
                    <span className="rules-outcome-label">ACIERTO FUERTE</span>
                    <h4>Tipo correcto y ATK suficiente</h4>
                    <p>El atacante pierde el ATK de tu carta. No recibes daño de retorno.</p>
                    <small>Si tienes una carta de contraataque, puedes usarla. El atacante responde con 200 HP solo si sobrevive.</small>
                  </article>
                  <article className="rules-outcome rules-outcome-weak">
                    <span className="rules-outcome-label">ACIERTO DÉBIL</span>
                    <h4>Tipo correcto, pero ATK menor</h4>
                    <p>El atacante pierde el ATK de tu carta. Tú recibes solo la diferencia de ATK, sin penalización.</p>
                    <small>Si tienes una carta de contraataque, puedes usarla. El atacante responde con 200 HP solo si sobrevive.</small>
                  </article>
                  <article className="rules-outcome rules-outcome-failed">
                    <span className="rules-outcome-label">ATAQUE FALLIDO</span>
                    <h4>Tipo de habilidad incorrecto</h4>
                    <p>El atacante no pierde HP. Tú recibes la diferencia de ATK más un 10% del ATK del problema.</p>
                    <small>Si sobrevives al retorno, el atacante responde con 200 HP.</small>
                  </article>
                </div>
              </section>

              <section aria-labelledby="especiales-titulo">
                <h3 id="especiales-titulo" className="text-xl font-bold mt-6">Cartas especiales</h3>
                <div className="rules-specials">
                  <p><strong>Curación:</strong> recupera HP hasta un máximo de 4000 y conservas el problema actual.</p>
                  <p><strong>Estudiar, reunirse o documentar:</strong> omite el problema y pasa al siguiente sin recibir daño.</p>
                  <p><strong>Contraataque:</strong> tras un acierto, puedes jugarlo para restar su ATK una segunda vez al atacante.</p>
                </div>
              </section>

              <section className="rules-turn-note" aria-labelledby="ceder-titulo">
                <h3 id="ceder-titulo" className="text-lg font-bold">Si cedes o se acaba el tiempo</h3>
                <p>El atacante te quita el ATK completo del problema. Si sobrevives, aparece otro. Al ceder robas una carta si hay en el mazo y tienes espacio; además, cada dos ataques enemigos robas otra si sigues en pie y tienes menos de 5.</p>
              </section>

              <p className="text-sm text-gray-400">Los mensajes de combate duran entre 5 y 10 segundos según su longitud. El aviso de tiempo agotado permanece 3 segundos antes de que ataque el contrincante.</p>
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
