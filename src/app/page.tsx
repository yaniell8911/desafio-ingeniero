"use client";

import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Card from '@/components/Card';
import { problemas, cartas, CartaSkill, Problema, SkillType } from '@/data/duelData';
import { calcularTiempoLectura } from '@/lib/readingTime';

const ataquesEnemigos = [
  "¡Día de Apagón! Se va la luz y el servidor se cae.",
  "¡Atraso en el Sprint! El equipo no llega a la fecha de entrega.",
  "¡ETECSA fuera de cobertura! Sin internet, no hay deploy.",
  "¡Meet no realizada! El cliente no se presentó a la reunión.",
  "¡Bug en Producción! Los usuarios reportan caídas masivas.",
  "¡Cambio de último minuto! El cliente quiere otra funcionalidad.",
  "¡Fallo en el CI/CD! El pipeline se rompe y no hay despliegue.",
  "¡Servidor caído! La base de datos no responde."
];

interface HomeProps {
  testCartas?: CartaSkill[];
}

const pistasPorHabilidad: Record<SkillType, string[]> = {
  Analisis: ['requisitos', 'funcionalidad', 'dashboard', 'métricas', 'datos dispersos'],
  QA: ['calidad', 'falla', 'reportes vagos', 'reproducir el error', 'errores'],
  Backend: ['endpoint', 'responder', 'servicios', 'API'],
  BaseDeDatos: ['base de datos', 'consulta SQL', 'SQL', 'tablas'],
  Gestion: ['equipo', 'tareas', 'cliente', 'entrega', 'prioridades', 'alcance'],
  Soporte: ['equipo', 'cliente', 'ayuda'],
  Automatizacion: ['release', 'probando manualmente', 'pipeline', 'publicar', 'compilación'],
  Seguridad: ['auditoría', 'estándares', 'documentación está al día', 'autorización', 'información sensible'],
  DevOps: ['pipeline', 'publicar', 'despliegue', 'servidor'],
};

function resaltarPistas(descripcion: string, habilidad: SkillType): ReactNode[] {
  const pistas = [...pistasPorHabilidad[habilidad]].sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${pistas.join('|')})`, 'gi');

  return descripcion.split(regex).map((fragmento, index) => {
    const esPista = pistas.some((pista) => fragmento.localeCompare(pista, 'es', { sensitivity: 'base' }) === 0);
    return esPista
      ? <mark key={`${fragmento}-${index}`} className="problem-keyword">{fragmento}</mark>
      : fragmento;
  });
}

export default function Home({ testCartas }: HomeProps = {}) {
  const [cartaSeleccionada, setCartaSeleccionada] = useState<CartaSkill | null>(null);
  // NUEVO ESTADO: exito_parcial
  const [resultado, setResultado] = useState<'exito' | 'exito_parcial' | 'fallo' | 'soporte' | 'contraataque' | 'ataque_enemigo' | null>(null);
  const [turnoActual, setTurnoActual] = useState(0);
  
  // ESTADOS DE COMBATE
  const [hpJugador, setHpJugador] = useState(4000);
  const [hpAtacante, setHpAtacante] = useState(8000); 
  const [nivelProblema, setNivelProblema] = useState(1);
  
  const [juegoTerminado, setJuegoTerminado] = useState<'victoria' | 'derrota' | null>(null);
  const [nombreJugador, setNombreJugador] = useState<string>('');
  const [mostrarModalNombre, setMostrarModalNombre] = useState(false);
  const [mostrarIntro, setMostrarIntro] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  
  const [mano, setMano] = useState<CartaSkill[]>([]);
  const [cartaEnfocada, setCartaEnfocada] = useState<number | null>(null);
  const [cartaPrevisualizada, setCartaPrevisualizada] = useState<CartaSkill | null>(null);
  const [posicionBurbuja, setPosicionBurbuja] = useState({ top: 0, left: 0 });
  const [burbujaDebajo, setBurbujaDebajo] = useState(false);
  const burbujaFijadaRef = useRef(false);
  const cierreBurbujaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [deck, setDeck] = useState<CartaSkill[]>([]);
  const hpJugadorRef = useRef(hpJugador);
  const manoRef = useRef(mano);
  const deckRef = useRef(deck);
  const rondasAtaqueRef = useRef(0);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  // TEMPORIZADOR Y MENSAJES
  const [tiempoRestante, setTiempoRestante] = useState(20);
  const [juegoPausado, setJuegoPausado] = useState(false);
  const [mostrarConfirmacionHuir, setMostrarConfirmacionHuir] = useState(false);
  const [mensajeAtaqueEnemigo, setMensajeAtaqueEnemigo] = useState<string>('');
  const [animarAtaqueEnemigo, setAnimarAtaqueEnemigo] = useState(false);
  const [mensajeExitoParcial, setMensajeExitoParcial] = useState<string>('');
  
  // ESTADO PARA EL CONTRAATAQUE
  const [esperandoContraataque, setEsperandoContraataque] = useState(false);

  useEffect(() => {
    hpJugadorRef.current = hpJugador;
    manoRef.current = mano;
    deckRef.current = deck;
  }, [hpJugador, mano, deck]);

  const problemaActual: Problema = problemas[turnoActual];
  const atkProblema = problemaActual.atk + ((nivelProblema - 1) * 500);

  const cerrarBurbuja = useCallback(() => {
    if (cierreBurbujaRef.current) clearTimeout(cierreBurbujaRef.current);
    burbujaFijadaRef.current = false;
    setCartaPrevisualizada(null);
  }, []);

  const abrirBurbuja = (carta: CartaSkill, elemento: HTMLElement, fijar = false) => {
    if (cierreBurbujaRef.current) clearTimeout(cierreBurbujaRef.current);
    const rect = elemento.getBoundingClientRect();
    const anchoBurbuja = Math.min(300, window.innerWidth - 24);
    const left = Math.max(12, Math.min(window.innerWidth - anchoBurbuja - 12, rect.left + rect.width / 2 - anchoBurbuja / 2));
    const burbujaVaDebajo = rect.top <= 205;
    const top = burbujaVaDebajo ? Math.min(rect.bottom + 12, window.innerHeight - 170) : rect.top - 180;
    setPosicionBurbuja({ top, left });
    setBurbujaDebajo(burbujaVaDebajo);
    setCartaPrevisualizada(carta);
    if (fijar) {
      burbujaFijadaRef.current = true;
    }
  };

  const programarCierreBurbuja = () => {
    if (burbujaFijadaRef.current) return;
    cierreBurbujaRef.current = setTimeout(() => setCartaPrevisualizada(null), 180);
  };

  useEffect(() => {
    if (!cartaPrevisualizada) return;
    const cerrarAlHacerClickFuera = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && (target.closest('[data-card-preview]') || target.closest('[data-attack-bubble]'))) return;
      cerrarBurbuja();
    };
    document.addEventListener('pointerdown', cerrarAlHacerClickFuera);
    return () => document.removeEventListener('pointerdown', cerrarAlHacerClickFuera);
  }, [cartaPrevisualizada, cerrarBurbuja]);

  const avanzarAlSiguienteProblema = useCallback(() => {
    setTurnoActual((turno) => (turno + 1) % problemas.length);
    setNivelProblema(1);
    setCartaSeleccionada(null);
    setResultado(null);
    setTiempoRestante(20);
    setMensajeAtaqueEnemigo('');
    setMensajeExitoParcial('');
    setEsperandoContraataque(false);
  }, []);

  const robarCartas = useCallback((cantidad: number) => {
    let manoActual = manoRef.current;
    let deckActual = deckRef.current;
    let robadas = 0;

    while (robadas < cantidad && manoActual.length < 5) {
      const carta = deckActual.find((c) => !manoActual.some((m) => m.id === c.id));
      if (!carta) break;
      manoActual = [...manoActual, carta];
      deckActual = deckActual.filter((c) => c.id !== carta.id);
      robadas += 1;
    }

    if (robadas > 0) {
      manoRef.current = manoActual;
      deckRef.current = deckActual;
      setMano(manoActual);
      setDeck(deckActual);
    }

    return robadas;
  }, []);

  const iniciarTurnoAtacante = useCallback((dano = 200, premioPorCeder = false, porTiempoAgotado = false) => {
    if (hpAtacante <= 0) {
      setJuegoTerminado('victoria');
      return;
    }

    const hpRestante = Math.max(0, hpJugadorRef.current - dano);
    hpJugadorRef.current = hpRestante;
    setHpJugador(hpRestante);
    rondasAtaqueRef.current += 1;

    const recompensas: string[] = [];
    if (hpRestante > 0) {
      if (premioPorCeder && robarCartas(1) > 0) {
        recompensas.push('Recibes una carta por ceder el turno.');
      }
      if (rondasAtaqueRef.current % 2 === 0 && robarCartas(1) > 0) {
        recompensas.push('Recibes una carta gratis por completar dos rondas de ataque.');
      }
    }

    const ataque = ataquesEnemigos[Math.floor(Math.random() * ataquesEnemigos.length)];
    setMensajeAtaqueEnemigo(`${ataque} Recibes ${dano} HP de daño. ${recompensas.join(' ')}`.trim());
    setAnimarAtaqueEnemigo(dano === 200 || porTiempoAgotado);
    setResultado('ataque_enemigo');
  }, [hpAtacante, robarCartas]);

  // 1. INICIALIZAR JUEGO
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
      const nombreGuardado = localStorage.getItem('duelista_nombre');
      if (nombreGuardado) setNombreJugador(nombreGuardado); else setMostrarModalNombre(true);

      if (testCartas && testCartas.length > 0) {
        setMano(testCartas.slice(0, 5));
        setDeck(testCartas.slice(5));
        return;
      }

      const cartasUnicas = cartas.filter((carta, index, self) =>
        index === self.findIndex((c) => c.id === carta.id)
      );

      const mazoBarajado = [...cartasUnicas].sort(() => Math.random() - 0.5);
      setMano(mazoBarajado.slice(0, 5));
      setDeck(mazoBarajado.slice(5));
    }, 0);
    return () => clearTimeout(timer);
  }, [testCartas]);

  // 2. TEMPORIZADOR
  useEffect(() => {
    if (juegoPausado || mostrarConfirmacionHuir || juegoTerminado || mostrarModalNombre || mostrarIntro || cartaSeleccionada || resultado || esperandoContraataque || mensajeError) return;

    if (tiempoRestante <= 0) {
      setMensajeError("Se agotó el tiempo para responder. El atacante tomará el turno.");
      return;
    }

    const timer = setInterval(() => {
      setTiempoRestante((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [tiempoRestante, juegoPausado, mostrarConfirmacionHuir, resultado, juegoTerminado, mostrarModalNombre, mostrarIntro, cartaSeleccionada, esperandoContraataque, iniciarTurnoAtacante, atkProblema, mensajeError]);

  // Cada fase tiene una sola transición: acción del jugador, turno del atacante y problema nuevo.
  useEffect(() => {
    if (!resultado || juegoTerminado || juegoPausado || mostrarConfirmacionHuir) return;

    if (resultado === 'ataque_enemigo') {
      const timer = setTimeout(() => {
        if (hpJugador <= 0) {
          setJuegoTerminado('derrota');
        } else if (hpAtacante <= 0) {
          setJuegoTerminado('victoria');
        } else {
          avanzarAlSiguienteProblema();
        }
      }, calcularTiempoLectura(mensajeAtaqueEnemigo));
      return () => clearTimeout(timer);
    }

    if (resultado === 'soporte') {
      const timer = setTimeout(() => {
        if (cartaSeleccionada?.efecto === 'skip') {
          avanzarAlSiguienteProblema();
        } else {
          setResultado(null);
          setCartaSeleccionada(null);
          setTiempoRestante(20);
        }
      }, calcularTiempoLectura(mensajeExitoParcial));
      return () => clearTimeout(timer);
    }

    if (esperandoContraataque) return;

    const timer = setTimeout(() => {
      if (hpJugador <= 0) {
        setJuegoTerminado('derrota');
      } else if (hpAtacante <= 0) {
        setJuegoTerminado('victoria');
      } else {
        iniciarTurnoAtacante(200);
      }
    }, calcularTiempoLectura(mensajeExitoParcial));
    return () => clearTimeout(timer);
  }, [resultado, juegoTerminado, juegoPausado, mostrarConfirmacionHuir, hpJugador, hpAtacante, esperandoContraataque, cartaSeleccionada, mensajeAtaqueEnemigo, mensajeExitoParcial, avanzarAlSiguienteProblema, iniciarTurnoAtacante]);

  useEffect(() => {
    if (!mensajeError) return;

    const timer = setTimeout(() => {
      setMensajeError(null);
      iniciarTurnoAtacante(atkProblema, false, true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [mensajeError, iniciarTurnoAtacante, atkProblema]);

  const manejarLanzamiento = (carta: CartaSkill) => {
    if (cartaSeleccionada || mostrarModalNombre || juegoTerminado) return;

    cerrarBurbuja();
    
    setCartaSeleccionada(carta);
    setMano((prevMano) => prevMano.filter((c) => c.id !== carta.id));

    if (carta.efecto === 'cura') {
      setResultado('soporte');
      setHpJugador((prevHp) => Math.min(4000, prevHp + (carta.valorEfecto || 0)));
      setMensajeExitoParcial(`Recuperas ${carta.valorEfecto || 0} HP.`);
      return;
    } 

    if (carta.efecto === 'skip') {
      setResultado('soporte');
      setMensajeExitoParcial('El problema actual queda superado. Preparando el siguiente.');
      return;
    }
    
    // LÓGICA DE COMBATE
    if (carta.tipo === problemaActual.skillRequerida) {
      // ES UN ACIERTO
      const nuevoHpAtacante = Math.max(0, hpAtacante - carta.atk);
      setHpAtacante(nuevoHpAtacante);

      let hpJugadorDespuesDelRebote = hpJugador;

      if (carta.atk < atkProblema) {
        setResultado('exito_parcial');
        
        const diferencia = Math.abs(atkProblema - carta.atk);
        const danoRecibido = diferencia;
        
        setMensajeExitoParcial(`¡Problema resuelto! Pero fue una mitigación a medias. Recibes ${danoRecibido.toFixed(0)} de daño por la diferencia de poder.`);
        
        hpJugadorDespuesDelRebote = Math.max(0, hpJugador - danoRecibido);
        setHpJugador(hpJugadorDespuesDelRebote);
      } else {
        setResultado('exito');
        setMensajeExitoParcial(problemaActual.solucionReal);
      }

      const tieneContraataque = mano.some(c => c.efecto === 'contraataque');
      if (tieneContraataque && hpJugadorDespuesDelRebote > 0 && nuevoHpAtacante > 0) {
        setEsperandoContraataque(true);
      }

    } else {
      const diferencia = Math.abs(atkProblema - carta.atk);
      const penalizacion = atkProblema * 0.1;
      const danoRecibido = diferencia + penalizacion;
      
      setMensajeExitoParcial(`¡La carta no es efectiva! Recibes ${danoRecibido.toFixed(0)} de daño (Diferencia: ${diferencia.toFixed(0)} + 10% Penalización: ${penalizacion.toFixed(0)}).`);
      
      const nuevoHpJugador = Math.max(0, hpJugador - danoRecibido);
      setHpJugador(nuevoHpJugador);
      
      setResultado('fallo');
    }
  };

  const obtenerPrevision = (carta: CartaSkill) => {
    if (carta.efecto === 'cura') {
      const recuperacion = Math.min(carta.valorEfecto || 0, 4000 - hpJugador);
      return `Recuperas ${recuperacion} HP${recuperacion === 0 ? ' (ya tienes la vida al máximo)' : ''}.`;
    }
    if (carta.efecto === 'skip') return 'Superas el problema actual y pasas al siguiente.';

    const acierta = carta.tipo === problemaActual.skillRequerida;
    const diferencia = Math.abs(atkProblema - carta.atk);
    const danioFallo = diferencia + atkProblema * 0.1;
    const tieneContraataque = mano.some((c) => c.efecto === 'contraataque');

    if (!acierta) {
      return `No coincide con ${problemaActual.skillRequerida}: el atacante no pierde HP. Recibes ${danioFallo.toFixed(0)} de rebote, incluida la penalización del 10%, y luego 200 HP de su respuesta.`;
    }
    if (carta.atk < atkProblema) {
      return `Acierto débil: quitas ${Math.min(carta.atk, hpAtacante)} HP al atacante y recibes ${diferencia.toFixed(0)} HP de rebote (solo la diferencia de ATK). Después responderá con 200 HP${tieneContraataque ? '; puedes usar tu contraataque antes' : ''}.`;
    }
    const danio = Math.min(carta.atk, hpAtacante);
    return `Acierto fuerte: quitas ${danio} HP al atacante sin rebote${danio >= hpAtacante ? '; el duelo termina si este golpe lo derrota' : tieneContraataque ? '. Puedes usar tu contraataque antes de su respuesta' : '; luego responderá con 200 HP'}.`;
  };

  const textoAccionPrevisualizada = cartaPrevisualizada?.efecto === 'cura' || cartaPrevisualizada?.efecto === 'skip'
    ? 'Usar carta'
    : 'Atacar';

  const cierreTituloAtaque = mensajeAtaqueEnemigo.indexOf('!');
  const tituloAtaqueEnemigo = cierreTituloAtaque >= 0 ? mensajeAtaqueEnemigo.slice(0, cierreTituloAtaque + 1) : '';
  const detalleAtaqueEnemigo = cierreTituloAtaque >= 0 ? mensajeAtaqueEnemigo.slice(cierreTituloAtaque + 1).trim() : mensajeAtaqueEnemigo;

  const ejecutarContraataque = () => {
    if (!esperandoContraataque || juegoTerminado) return;
    
    const cartaContra = mano.find(c => c.efecto === 'contraataque');
    if (!cartaContra) return;

    setEsperandoContraataque(false);
    setCartaSeleccionada(cartaContra); 
    setMano(prev => prev.filter(c => c.id !== cartaContra.id));
    
    setResultado('contraataque');
    const nuevoHpAtacante = Math.max(0, hpAtacante - cartaContra.atk);
    setHpAtacante(nuevoHpAtacante);
    setMensajeExitoParcial(`Contraataque directo: ${cartaContra.atk} de daño al atacante.`);
  };

  const omitirContraataque = () => {
    setEsperandoContraataque(false);
    setMensajeExitoParcial('Terminas tu turno. El atacante responderá ahora.');
  };

  const cederTurno = () => {
    if (cartaSeleccionada || juegoTerminado || esperandoContraataque) return;
    iniciarTurnoAtacante(atkProblema, true);
  };

  const huirDelDuelo = () => {
    cerrarBurbuja();
    localStorage.removeItem('duelista_nombre');
    setNombreJugador('');
    const cartasUnicas = cartas.filter((carta, index, self) =>
      index === self.findIndex((c) => c.id === carta.id)
    );
    const mazoBarajado = [...cartasUnicas].sort(() => Math.random() - 0.5);
    const manoInicial = testCartas && testCartas.length > 0 ? testCartas.slice(0, 5) : mazoBarajado.slice(0, 5);
    const mazoInicial = testCartas && testCartas.length > 0 ? testCartas.slice(5) : mazoBarajado.slice(5);

    setTurnoActual(0);
    setHpJugador(4000);
    hpJugadorRef.current = 4000;
    setHpAtacante(8000);
    setNivelProblema(1);
    setCartaSeleccionada(null);
    setCartaEnfocada(null);
    setResultado(null);
    setJuegoTerminado(null);
    setTiempoRestante(20);
    setMensajeError(null);
    setMensajeAtaqueEnemigo('');
    setMensajeExitoParcial('');
    setEsperandoContraataque(false);
    setJuegoPausado(false);
    setMostrarConfirmacionHuir(false);
    setMostrarModalNombre(true);
    setMano(manoInicial);
    manoRef.current = manoInicial;
    setDeck(mazoInicial);
    deckRef.current = mazoInicial;
    rondasAtaqueRef.current = 0;
    setMostrarIntro(true);
  };

  const reiniciarJuego = () => {
    localStorage.removeItem('duelista_nombre');
    setNombreJugador('');
    setMostrarModalNombre(true);
    setTurnoActual(0);
    setHpJugador(4000);
    hpJugadorRef.current = 4000;
    setHpAtacante(8000);
    setNivelProblema(1);
    setCartaSeleccionada(null);
    setResultado(null);
    setJuegoTerminado(null);
    setMensajeError(null);
    setTiempoRestante(20);
    rondasAtaqueRef.current = 0;
    setEsperandoContraataque(false);
    setMensajeExitoParcial('');
    setMensajeAtaqueEnemigo('');
    setMostrarIntro(true);
    
    if (testCartas && testCartas.length > 0) {
      setMano(testCartas.slice(0, 5));
      setDeck(testCartas.slice(5));
      return;
    }

    const cartasUnicas = cartas.filter((carta, index, self) =>
      index === self.findIndex((c) => c.id === carta.id)
    );

    const mazoBarajado = [...cartasUnicas].sort(() => Math.random() - 0.5);
    setMano(mazoBarajado.slice(0, 5));
    setDeck(mazoBarajado.slice(5));
  };

  const stackTecnico = [
    { name: 'Docker', icon: '🐳' },
    { name: 'Redis', icon: '🔴' },
    { name: 'FastAPI', icon: '🐍' },
    { name: 'JMeter', icon: '⚡' },
    { name: 'Playwright', icon: '🎭' },
    { name: 'PostgreSQL', icon: '🐘' },
    { name: 'MySQL', icon: '🐬' },
    { name: 'MariaDB', icon: '🦭' },
    { name: 'MongoDB', icon: '🍃' },
    { name: 'Pentaho (ETL)', icon: '🔄' },
    { name: 'Power BI', icon: '📊' },
    { name: 'Postman', icon: '📬' },
    { name: 'Swagger', icon: '📖' },
    { name: 'WordPress', icon: '🌐' },
    { name: 'Frappe/ERP', icon: '🏢' },
    { name: 'Git', icon: '🌿' },
  ];

  if (!isMounted) return null;

  // --- MODO HISTORIA (INTRO) ---
  if (mostrarIntro) {
    return (
        <main className="game-scene app-screen h-dvh min-h-0 w-full flex items-start sm:items-center justify-center p-3 sm:p-4 relative overflow-y-auto overscroll-y-contain">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="app-panel app-intro-panel my-2 sm:my-auto bg-neutral-800 border-4 border-yellow-600 p-4 pt-14 sm:p-8 sm:pt-8 rounded-xl text-center max-w-2xl w-full shadow-2xl relative z-10">
          <nav aria-label="Información del proyecto" className="absolute top-3 right-3 flex gap-2">
            <Link href="/ayuda?tab=reglas" aria-label="Abrir ayuda" title="Ayuda" className="size-10 rounded-full border border-yellow-500/70 bg-neutral-900 text-yellow-400 hover:bg-yellow-500 hover:text-black transition-colors flex items-center justify-center">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.9 1.4-1.9 3"/><path d="M12 17h.01"/></svg>
            </Link>
            <Link href="/ayuda?tab=cv" aria-label="Abrir currículum" title="Currículum" className="size-10 rounded-full border border-blue-400/70 bg-neutral-900 text-blue-300 hover:bg-blue-500 hover:text-white transition-colors flex items-center justify-center">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>
            </Link>
          </nav>
          <h1 className="text-4xl font-bold mb-4 text-yellow-500">⚔️ Desafío del Ingeniero</h1>
          <p className="text-gray-300 mb-5 sm:mb-6 text-base sm:text-lg leading-relaxed">
            &quot;Con más de 10 años de experiencia en el ciclo de vida del software, he aprendido que el verdadero desafío no es escribir código, sino garantizar su calidad. Como Arquitecto, DBA, QA y Analista, mi misión es simple: convertir el caos en productos que funcionan. ¿Estás listo para desafiarme?&quot;
          </p>
          
          <div className="bg-neutral-900/50 p-3 sm:p-4 rounded-lg border border-gray-700 mb-5 sm:mb-8">
            <p className="text-xs text-gray-500 uppercase font-bold mb-2">Stack Técnico</p>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
              {stackTecnico.map((tech) => (
                <div key={tech.name} className="flex flex-col items-center gap-1">
                  <span className="text-xl sm:text-2xl">{tech.icon}</span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => setMostrarIntro(false)} className="bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-3 px-6 sm:px-8 rounded transition-colors text-base sm:text-lg">
            ¡Aceptar el Desafío!
          </button>
        </motion.div>
      </main>
    );
  }

  // --- MODAL DE NOMBRE ---
  if (mostrarModalNombre) {
    return (
        <main className="game-scene app-screen h-dvh min-h-0 w-full flex items-start sm:items-center justify-center p-3 sm:p-4 relative overflow-y-auto overscroll-y-contain">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="app-panel app-name-panel my-2 sm:my-auto bg-neutral-800 border-2 border-yellow-600 p-4 sm:p-8 rounded-xl text-center max-w-md w-full shadow-2xl relative z-10">
          <h1 className="text-3xl font-bold mb-2 text-yellow-500">¿Quién osa desafiarme?</h1>
          <p className="text-gray-400 mb-6 text-sm">Antes de empezar, ¿cómo te llamas, Duelista?</p>
          <form onSubmit={(e) => { e.preventDefault(); const nombre = nombreJugador.trim(); if (nombre) { localStorage.setItem('duelista_nombre', nombre); setNombreJugador(nombre); setMostrarModalNombre(false); } }} className="flex flex-col gap-4">
            <input type="text" value={nombreJugador} onChange={(e) => setNombreJugador(e.target.value)} placeholder="Tu nombre o alias..." className="app-name-input w-full bg-neutral-900 border border-gray-600 text-white px-4 py-3 rounded focus:outline-none focus:border-yellow-500 text-center font-bold" autoFocus />
            <button type="submit" className="bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-3 rounded transition-colors">¡Comenzar Duelo!</button>
          </form>
        </motion.div>
      </main>
    );
  }

  // --- PANTALLA DE FIN DE JUEGO ---
  if (juegoTerminado) {
    return (
        <main className="game-scene h-dvh w-full flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`app-panel game-over-panel ${juegoTerminado === 'victoria' ? 'game-over-victory' : 'game-over-defeat'} border-4 p-5 sm:p-8 rounded-xl text-center max-w-lg w-full shadow-2xl relative z-10`}>
          <h1 className="game-over-title text-3xl sm:text-4xl font-bold mb-4">
            {juegoTerminado === 'victoria' ? `¡${nombreJugador.toUpperCase()}, HAS GANADO!` : `¡${nombreJugador.toUpperCase()}, DUELO PERDIDO!`}
          </h1>
          <div className="game-over-stats flex justify-center gap-8 mb-8 p-4 rounded-lg border">
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold">Tu HP</p>
              <p className={`text-2xl font-mono ${hpJugador <= 0 ? 'text-red-500' : 'text-yellow-500'}`}>{hpJugador}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold">HP del Atacante</p>
              <p className={`text-2xl font-mono ${hpAtacante <= 0 ? 'text-green-500' : 'text-red-500'}`}>{hpAtacante}</p>
            </div>
          </div>
          <button onClick={reiniciarJuego} className="app-primary-button text-slate-950 font-bold py-3 px-8 rounded-lg transition-colors text-lg">Jugar de Nuevo</button>
        </motion.div>
      </main>
    );
  }

  // --- TABLERO DE JUEGO ---
  return (
    <main className="game-scene h-dvh min-h-0 w-full text-white flex flex-col p-2 md:p-3 overflow-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      {/* AVISO DE TIEMPO AGOTADO */}
      <AnimatePresence>
        {mensajeError && (
          <div className="absolute inset-0 z-[80] flex items-center justify-center p-5 pointer-events-none">
            <motion.div initial={{ opacity: 0, scale: .9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .95 }} className="timeout-notice w-full max-w-lg rounded-xl border px-5 py-5 text-center shadow-2xl">
              <span aria-hidden="true" className="text-3xl">⌛</span>
              <h2 className="mt-2 text-xl font-black uppercase tracking-wide">Tiempo agotado</h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed">{mensajeError}</p>
              <p className="mt-3 text-[10px] uppercase tracking-[.18em] text-white/65">El turno del atacante comienza en breve</p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HUD SUPERIOR */}
      <div className="game-hud w-full grid grid-cols-2 sm:flex sm:justify-between items-start gap-1 px-1 sm:px-4 relative z-10 shrink-0">
        <div className={`game-hud-player col-start-1 row-start-1 min-w-0 bg-blue-900/80 border px-2 py-1 sm:px-4 sm:py-2 rounded-lg shadow-lg flex items-center gap-1 sm:gap-3 transition-colors ${hpJugador <= 1000 ? 'border-red-500 animate-pulse bg-red-900/80' : 'border-blue-500'}`}>
          <span className="text-2xl">🧑‍💻</span>
          <div className="min-w-0 flex-1 w-full sm:w-32 md:w-48">
            <p className="text-[10px] sm:text-xs text-blue-300 font-bold uppercase truncate">{nombreJugador} (Tu Turno)</p>
            <div className="game-hp-track w-full bg-neutral-950 rounded-full h-4 border border-neutral-700 overflow-hidden relative mt-1">
              <motion.div className={`game-hp-fill game-hp-fill-player h-full ${hpJugador > 2000 ? 'bg-green-500' : hpJugador > 1000 ? 'bg-yellow-500' : 'bg-red-500'}`} initial={{ width: '100%' }} animate={{ width: `${(hpJugador / 4000) * 100}%` }} />
              <span data-testid="hp-jugador" className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">{hpJugador} / 4000 HP</span>
            </div>
          </div>
        </div>

        <div className="game-hud-controls col-span-2 row-start-2 sm:col-auto sm:row-auto flex flex-row items-center justify-center gap-2">
          <div className={`bg-neutral-800 border-2 px-3 py-1 rounded-full shadow-lg flex items-center justify-center font-mono font-bold text-base sm:text-xl transition-colors ${tiempoRestante <= 5 ? 'border-red-500 text-red-500 animate-pulse' : 'border-gray-600 text-gray-300'}`}>
            ⏳ {tiempoRestante}s
          </div>
          <button
            type="button"
            onClick={() => setJuegoPausado(true)}
            aria-label="Pausar juego"
            title="Pausar juego"
            className="size-10 shrink-0 rounded-full border border-gray-500 bg-neutral-800 text-gray-100 shadow-lg transition-colors hover:border-yellow-400 hover:text-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
          >
            <span aria-hidden="true">⏸</span>
          </button>
          <button
            type="button"
            onClick={() => { cerrarBurbuja(); setMostrarConfirmacionHuir(true); }}
            aria-label="Huir del duelo"
            title="Huir del duelo"
            className="size-10 shrink-0 rounded-full border border-[#bd7c84]/70 bg-neutral-800 text-[#d99aa1] shadow-lg transition-colors hover:border-[#d99aa1] hover:bg-[#542f36] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99aa1]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
            </svg>
          </button>
        </div>
        
        <div className={`game-hud-enemy col-start-2 row-start-1 min-w-0 bg-red-900/80 border px-2 py-1 sm:px-4 sm:py-2 rounded-lg shadow-lg flex items-center gap-1 sm:gap-3 flex-row-reverse transition-colors ${hpAtacante <= 2000 ? 'border-green-500 animate-pulse bg-green-900/80' : 'border-red-500'}`}>
          <span className="text-2xl">👹</span>
          <div className="min-w-0 flex-1 w-full sm:w-32 md:w-48 text-right">
            <p className="text-[10px] sm:text-xs text-red-300 font-bold uppercase truncate">Atacante</p>
            <div className="game-hp-track w-full bg-neutral-950 rounded-full h-4 border border-neutral-700 overflow-hidden relative mt-1">
              <motion.div className={`game-hp-fill game-hp-fill-enemy h-full ${hpAtacante > 4000 ? 'bg-red-600' : hpAtacante > 2000 ? 'bg-orange-500' : 'bg-yellow-500'}`} initial={{ width: '100%' }} animate={{ width: `${(hpAtacante / 8000) * 100}%` }} />
              <span data-testid="hp-atacante" className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">{hpAtacante} / 8000 HP</span>
            </div>
          </div>
        </div>
      </div>

      <div className="game-arena flex-1 min-h-0 flex flex-col items-center justify-evenly gap-1 relative w-full max-w-5xl mx-auto py-1">
        <motion.div layout className={`game-problem-panel shrink-0 bg-neutral-800 border-2 p-3 md:py-2 md:px-6 rounded-xl w-full max-w-3xl text-center z-10 ${nivelProblema > 1 ? 'border-[#b88450] shadow-[0_0_18px_rgba(184,132,80,0.24)]' : 'border-[#75454a] shadow-[0_0_18px_rgba(117,69,74,0.2)]'}`}>
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-xs font-bold text-[#c78379] tracking-widest uppercase">Problema Actual:</h2>
            {nivelProblema > 1 && <span className="text-xs font-bold bg-orange-600 text-white px-2 py-0.5 rounded animate-pulse">NIVEL {nivelProblema}</span>}
          </div>
          <h3 className="text-lg md:text-xl font-bold mb-1">{problemaActual.titulo}</h3>
          <p className="problem-description text-gray-400 text-xs md:text-sm mb-2">{resaltarPistas(problemaActual.descripcion, problemaActual.skillRequerida)}</p>
          <div className="flex justify-between items-center text-sm font-mono font-bold mt-2">
            <span className="text-blue-400">Debilidad: {problemaActual.skillRequerida}</span>
            <span className="text-red-400">ATK: {atkProblema}</span>
          </div>
        </motion.div>

        <div className="game-action-orbit h-[clamp(3rem,12vh,7rem)] shrink-0 w-full flex items-center justify-center relative z-20">
          <AnimatePresence>
            {cartaSeleccionada && (
              <motion.div initial={{ y: 100, opacity: 0, rotateY: 180, scale: 0.7 }} animate={{ y: 0, opacity: 1, rotateY: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ type: "spring", stiffness: 80, damping: 12 }} style={{ transformStyle: "preserve-3d" }} className={`absolute flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 ${resultado === 'exito' ? 'bg-[#456b55]/25 border-[#76a58a] shadow-[0_0_24px_rgba(118,165,138,0.4)]' : resultado === 'contraataque' ? 'bg-[#75672f]/25 border-[#c6b36b] shadow-[0_0_24px_rgba(198,179,107,0.4)]' : resultado === 'exito_parcial' ? 'bg-[#80602a]/25 border-[#d4aa62] shadow-[0_0_24px_rgba(212,170,98,0.4)]' : resultado === 'fallo' ? 'bg-[#70463c]/25 border-[#c78970] shadow-[0_0_24px_rgba(199,137,112,0.4)]' : resultado === 'soporte' ? 'bg-[#456579]/25 border-[#83a9bc] shadow-[0_0_24px_rgba(131,169,188,0.4)]' : 'bg-[#70434a]/25 border-[#bd7c84] shadow-[0_0_24px_rgba(189,124,132,0.4)]'}`}>
                <span className="text-3xl sm:text-4xl drop-shadow-xl">{cartaSeleccionada.icono}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="game-result-slot w-full h-[clamp(10rem,22vh,11rem)] shrink-0 flex justify-center items-center relative z-30 pointer-events-none px-1">
          <AnimatePresence>
            {resultado && (
              <motion.div data-result={resultado} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className={`game-result-panel p-2 sm:p-3 rounded-xl text-center w-full max-w-lg md:max-w-2xl h-full max-h-full overflow-hidden pointer-events-auto shadow-2xl backdrop-blur-md
                ${resultado === 'exito' ? 'bg-[#315c45]/95 border-2 border-[#76a58a] shadow-[0_0_24px_rgba(118,165,138,0.35)]' 
                : resultado === 'exito_parcial' ? 'bg-[#705526]/95 border-2 border-[#d4aa62] shadow-[0_0_24px_rgba(212,170,98,0.32)]' 
                : resultado === 'fallo' ? 'bg-[#633d34]/95 border-2 border-[#c78970] shadow-[0_0_24px_rgba(199,137,112,0.3)]' 
                : resultado === 'contraataque' ? 'bg-[#62572d]/95 border-2 border-[#c6b36b] shadow-[0_0_24px_rgba(198,179,107,0.3)]' 
                : resultado === 'soporte' ? 'bg-[#35586b]/95 border-2 border-[#83a9bc] shadow-[0_0_24px_rgba(131,169,188,0.3)]' 
                : 'bg-[#542f36]/95 border-2 border-[#bd7c84] shadow-[0_0_24px_rgba(189,124,132,0.3)]'}`}>
                <h4 className={`font-bold mb-1 text-white ${resultado === 'ataque_enemigo' ? 'text-base sm:text-lg' : 'text-xl'}`}>
                  {resultado === 'ataque_enemigo' ? '¡TURNO DEL ATACANTE!' 
                   : resultado === 'exito' ? `¡ATAQUE EXITOSO!` 
                   : resultado === 'exito_parcial' ? '¡MITIGACIÓN A MEDIAS!' 
                   : resultado === 'contraataque' ? '¡CONTRAATAQUE!' 
                   : resultado === 'soporte' ? '¡EFECTO MÁGICO!' 
                   : resultado === 'fallo' ? '¡ATAQUE FALLIDO! DAÑO DE RETORNO' : '¡ATAQUE DEL ATACANTE!'}
                </h4>
                {resultado === 'ataque_enemigo' && animarAtaqueEnemigo && tituloAtaqueEnemigo ? (
                  <div className="enemy-attack-copy">
                    <motion.div
                      key={tituloAtaqueEnemigo}
                      initial={{ opacity: 0, y: -8, scale: .92 }}
                      animate={{ opacity: 1, y: 0, scale: [1, 1.06, 1] }}
                      transition={{ duration: .65, ease: 'easeOut' }}
                      className="enemy-attack-callout"
                    >
                      <span aria-hidden="true">⚡</span>
                      <strong>{tituloAtaqueEnemigo}</strong>
                    </motion.div>
                    <p className="text-sm text-white font-medium line-clamp-4">{detalleAtaqueEnemigo}</p>
                  </div>
                ) : (
                  <p className="text-sm text-white font-medium line-clamp-4">
                    {resultado === 'ataque_enemigo' ? mensajeAtaqueEnemigo : mensajeExitoParcial}
                  </p>
                )}
                <p className="text-[10px] text-white/70 mt-2 uppercase tracking-widest">
                  {esperandoContraataque ? 'Puedes contraatacar o terminar tu turno' : resultado === 'ataque_enemigo' ? 'Después aparecerá un problema nuevo' : 'El turno continúa automáticamente'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ZONA INFERIOR */}
      <div className="game-bottom-zone w-full grid grid-cols-[1fr_auto] grid-rows-[minmax(0,1fr)_auto] items-stretch sm:flex sm:justify-between sm:items-end relative z-10 pb-1 sm:pb-0 shrink-0 h-[clamp(13rem,42vh,21rem)] sm:h-[clamp(11rem,34vh,18rem)] px-1 sm:px-2 md:px-8 gap-1">
        
        {/* DECK */}
        <div className="game-deck col-start-1 row-start-2 h-14 flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-2 sm:gap-0 w-auto sm:w-24 sm:h-auto shrink-0">
          <div className="relative w-8 h-11 sm:w-[clamp(3rem,8vw,6rem)] sm:h-[clamp(4rem,12vh,8rem)] flex items-center justify-center">
            {Array.from({ length: Math.min(3, deck.length) }).map((_, i) => (
              <div key={i} className="game-deck-back absolute w-7 h-10 sm:w-[clamp(2.75rem,6vw,5rem)] sm:h-[clamp(4rem,10vh,7rem)] bg-[#f4f1ea] border border-gray-400 rounded-sm shadow-md overflow-hidden flex flex-col p-1 sm:p-2 transition-all duration-300" style={{ transform: `translateY(-${i * 3}px) translateX(${i * 2}px) rotateZ(${i * 2}deg)`, zIndex: i, boxShadow: i === Math.min(3, deck.length) - 1 ? '0 4px 6px -1px rgba(0, 0, 0, 0.5)' : 'none' }}>
                <div className="game-deck-sigil w-3 h-3 sm:w-8 sm:h-8 rounded-full bg-gray-400 mx-auto mb-1 sm:mb-2 shrink-0"></div>
                <div className="w-full h-1 bg-gray-300 mb-1"></div>
                <div className="w-3/4 h-1 bg-gray-300 mb-1 mx-auto"></div>
                <div className="hidden sm:block w-5/6 h-1 bg-gray-200 mb-3 mx-auto"></div>
                <div className="hidden sm:block w-full h-1 bg-gray-300 mb-1"></div>
                <div className="hidden sm:block w-full h-1 bg-gray-300 mb-1"></div>
                <div className="hidden sm:block w-2/3 h-1 bg-gray-300"></div>
              </div>
            ))}
            {deck.length === 0 && <div className="w-7 h-10 sm:w-[clamp(2.75rem,6vw,5rem)] sm:h-[clamp(4rem,10vh,7rem)] border-2 border-dashed border-gray-600 rounded-sm opacity-30 flex items-center justify-center text-[8px] text-center p-1 text-gray-500">Sin CV</div>}
          </div>
          <span className="text-[9px] sm:text-[10px] text-gray-400 font-bold sm:mt-3 text-left sm:text-center uppercase tracking-wider whitespace-nowrap">Skills en CV ({deck.length})</span>
        </div>

        {/* MANO */}
        <div key={`mano-${mano.length}`} className="game-hand-scrollbar col-span-2 row-start-1 w-full min-w-0 flex justify-start sm:justify-center gap-2 items-end h-full max-w-none sm:max-w-3xl sm:mx-auto sm:col-auto sm:row-auto sm:flex-1 relative overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-proximity touch-pan-x px-1">
          <AnimatePresence>
            {mano.map((carta, index) => {
              const estaOculta = cartaSeleccionada?.id === carta.id;
              const deshabilitada = Boolean(cartaSeleccionada || resultado || juegoTerminado || carta.efecto === 'contraataque');

              return (
                <motion.div key={carta.id} data-card-preview onMouseEnter={(event) => { setCartaEnfocada(carta.id); if (!deshabilitada) abrirBurbuja(carta, event.currentTarget); }} onMouseLeave={() => { setCartaEnfocada(null); programarCierreBurbuja(); }} initial={{ opacity: 0, x: -100, y: 100, scale: 0.5, rotateZ: 0 }} animate={{ opacity: estaOculta ? 0 : 1, x: 0, y: estaOculta ? -100 : 0, rotateZ: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.5, y: -100, transition: { duration: 0.2 } }} transition={{ type: "spring", stiffness: 300, damping: 25 }} style={{ zIndex: estaOculta || cartaEnfocada === carta.id || cartaPrevisualizada?.id === carta.id ? 50 : index }} className="origin-bottom shrink-0 snap-center">
                  <div className="hover:-translate-y-2 hover:rotate-0 transition-transform duration-200">
                    <Card 
                      carta={carta} 
                      onClick={(cartaPulsada, elemento) => abrirBurbuja(cartaPulsada, elemento, true)}
                      disabled={deshabilitada} 
                      compact
                    />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* ACCIONES */}
        <div className="game-surrender col-start-2 row-start-2 h-14 flex flex-row sm:flex-col items-center justify-end sm:justify-center w-auto sm:w-24 sm:h-auto shrink-0">
          {esperandoContraataque ? (
             <div className="flex flex-row sm:flex-col gap-1 sm:gap-2 items-center">
               <button onClick={ejecutarContraataque} className="bg-yellow-600 hover:bg-yellow-500 text-black px-3 py-2 rounded text-xs font-bold animate-pulse">
                 ¡Contraatacar!
               </button>
               <button onClick={omitirContraataque} className="bg-neutral-700 hover:bg-neutral-600 text-white px-3 py-1 rounded text-[10px] font-bold">
                 Terminar Turno
               </button>
             </div>
          ) : (
            <button onClick={(e) => { e.stopPropagation(); cederTurno(); }} disabled={Boolean(cartaSeleccionada || resultado || juegoTerminado)} className={`game-surrender-button border-2 rounded-full sm:rounded-lg w-14 h-14 sm:w-20 sm:h-auto px-1 sm:px-4 py-1 sm:py-3 shadow-lg text-[9px] sm:text-sm font-bold transition-all flex flex-col items-center justify-center gap-0.5 sm:gap-1 ${resultado || juegoTerminado ? 'bg-neutral-800 border-neutral-600 text-gray-500 opacity-60 cursor-not-allowed' : 'bg-red-900/80 border-red-500 hover:bg-red-800 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}>
              <span className="text-2xl leading-none">🛡️</span>
              Ceder
            </button>
          )}
        </div>

      </div>

      <AnimatePresence>
        {cartaPrevisualizada && !cartaSeleccionada && !resultado && !juegoTerminado && (
          <motion.div
            data-attack-bubble
            onMouseEnter={() => { if (cierreBurbujaRef.current) clearTimeout(cierreBurbujaRef.current); }}
            onMouseLeave={programarCierreBurbuja}
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            transition={{ duration: 0.16 }}
            style={{ top: posicionBurbuja.top, left: posicionBurbuja.left }}
            className={`card-action-bubble fixed z-[100] w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border-2 border-[#d5c39d] bg-[#fffaf0] px-4 py-3 text-sm text-neutral-900 shadow-[0_12px_35px_rgba(0,0,0,0.55)] ${burbujaDebajo ? 'is-below' : ''}`}
          >
            <button type="button" onClick={cerrarBurbuja} aria-label="Cerrar vista previa" className="absolute right-2 top-1 text-neutral-500 hover:text-neutral-900 text-lg leading-none">×</button>
            <p className="pr-5 font-bold text-[#4a3b2c]">{cartaPrevisualizada.nombre}</p>
            <p className="mt-1 leading-snug">{obtenerPrevision(cartaPrevisualizada)}</p>
            <button
              type="button"
              aria-label={`${textoAccionPrevisualizada} con ${cartaPrevisualizada.nombre}`}
              onClick={(event) => { event.stopPropagation(); manejarLanzamiento(cartaPrevisualizada); }}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#6f3029] px-3 py-2 font-bold text-white transition-colors hover:bg-[#51251f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f3029]"
            >
              <span aria-hidden="true" className="text-xl leading-none">{textoAccionPrevisualizada === 'Atacar' ? '⚔️' : cartaPrevisualizada.efecto === 'cura' ? '✚' : '⏭️'}</span>
              {textoAccionPrevisualizada}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {juegoPausado && (
        <button
          type="button"
          onClick={() => setJuegoPausado(false)}
          aria-label="Juego pausado. Haz clic o toca cualquier parte para continuar."
          className="fixed inset-0 z-[200] flex h-dvh w-full cursor-pointer flex-col items-center justify-center gap-3 border-0 bg-neutral-950/[0.97] px-6 text-center text-white backdrop-blur-2xl"
        >
          <span aria-hidden="true" className="text-5xl text-yellow-400">⏸</span>
          <span className="text-3xl font-bold sm:text-4xl">Juego en pausa</span>
          <span className="text-sm text-gray-300 sm:text-base">Toca o haz clic en cualquier parte para continuar</span>
        </button>
      )}

      {mostrarConfirmacionHuir && (
        <div className="fixed inset-0 z-[210] flex h-dvh w-full items-center justify-center bg-neutral-950/[0.97] px-4 text-white backdrop-blur-2xl" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="confirmar-huida-titulo" aria-describedby="confirmar-huida-descripcion" className="w-full max-w-md rounded-2xl border border-[#bd7c84] bg-neutral-900 p-6 text-center shadow-[0_0_40px_rgba(189,124,132,0.18)] sm:p-8">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto size-10 text-[#d99aa1]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
            </svg>
            <h2 id="confirmar-huida-titulo" className="mt-3 text-2xl font-bold">¿Deseas huir del duelo?</h2>
            <p id="confirmar-huida-descripcion" className="mt-3 text-sm leading-relaxed text-gray-300 sm:text-base">
              Huir ahora podría causar desconfianza en el cliente. Si sales, el sprint podría verse afectado y tu PM se enfadará.
            </p>
            <div className="mt-6 flex flex-col-reverse justify-center gap-3 sm:flex-row">
              <button type="button" onClick={() => setMostrarConfirmacionHuir(false)} className="min-h-11 rounded-lg border border-gray-600 bg-neutral-800 px-5 py-2 font-bold text-gray-100 transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-300">
                No, continuar duelo
              </button>
              <button type="button" onClick={huirDelDuelo} className="min-h-11 rounded-lg border border-[#bd7c84] bg-[#542f36] px-5 py-2 font-bold text-white transition-colors hover:bg-[#70434a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99aa1]">
                Sí, huir
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
