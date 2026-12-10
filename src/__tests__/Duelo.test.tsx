import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Home from '../app/page';
import { calcularTiempoLectura } from '../lib/readingTime';
import { CartaSkill } from '../data/duelData';

const testCartas: CartaSkill[] = [
  { id: 1, nombre: 'Carta Correcta', tipo: 'Analisis', efecto: 'ataque', descripcion: 'Ataca', icono: '📝', atk: 2500 },
  { id: 2, nombre: 'Carta Incorrecta', tipo: 'QA', efecto: 'ataque', descripcion: 'Falla', icono: '🧪', atk: 1000 },
  { id: 3, nombre: 'Contraataque', tipo: 'Soporte', efecto: 'contraataque', descripcion: 'Contra', icono: '⚡', atk: 2000 },
  { id: 4, nombre: 'Curación', tipo: 'Soporte', efecto: 'cura', descripcion: 'Cura', icono: '🧪', atk: 0, valorEfecto: 1000 },
  { id: 5, nombre: 'Relleno', tipo: 'Backend', efecto: 'ataque', descripcion: 'Relleno', icono: '🛡️', atk: 1000 },
  { id: 6, nombre: 'Carta del mazo', tipo: 'QA', efecto: 'ataque', descripcion: 'En el mazo', icono: '📋', atk: 1000 },
  { id: 7, nombre: 'Segunda carta del mazo', tipo: 'Analisis', efecto: 'ataque', descripcion: 'En el mazo', icono: '🗂️', atk: 1500 },
];

jest.mock('../data/duelData', () => ({
  problemas: [
    { id: 1, titulo: 'Problema 1', descripcion: 'Falla 1', solucionReal: 'Solución 1', skillRequerida: 'Analisis', atk: 2000 },
    { id: 2, titulo: 'Problema 2', descripcion: 'Falla 2', solucionReal: 'Solución 2', skillRequerida: 'QA', atk: 2000 },
  ],
  cartas: [],
}));

describe('Flujos del juego de duelo', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    localStorage.removeItem('duelista_nombre');
    localStorage.setItem('duelista_nombre', 'TestUser');
  });

  afterEach(() => {
    act(() => { jest.clearAllTimers(); });
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  const iniciarJuego = (cartas = testCartas) => {
    render(<Home testCartas={cartas} />);
    act(() => { jest.advanceTimersByTime(0); });
    fireEvent.click(screen.getByText('¡Aceptar el Desafío!'));
  };

  const avanzarTiempo = (milisegundos: number) => {
    act(() => { jest.advanceTimersByTime(milisegundos); });
  };

  const avanzarMensaje = (texto: RegExp) => {
    const mensaje = screen.getByText(texto).textContent || '';
    avanzarTiempo(calcularTiempoLectura(mensaje));
  };

  const usarCarta = (nombre: string, accion = 'Atacar') => {
    fireEvent.click(screen.getByText(nombre));
    fireEvent.click(screen.getByRole('button', { name: `${accion} con ${nombre}` }));
  };

  test('un ataque fallido aplica el rebote y luego el atacante causa 200 HP antes del nuevo problema', () => {
    iniciarJuego();

    usarCarta('Carta Incorrecta');
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('2800 / 4000 HP');
    expect(screen.getByText(/La carta no es efectiva/i)).toBeInTheDocument();
    expect(screen.getByText(/ATAQUE FALLIDO/i)).toBeInTheDocument();

    avanzarMensaje(/La carta no es efectiva/i);
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('2600 / 4000 HP');
    expect(screen.getByText(/TURNO DEL ATACANTE/i)).toBeInTheDocument();

    avanzarMensaje(/Recibes 200 HP de daño\./i);
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });

  test('la burbuja cambia al tocar otra carta y se oculta al tocar fuera', () => {
    iniciarJuego();
    fireEvent.click(screen.getByText('Carta Correcta'));
    expect(screen.getByText(/Acierto fuerte/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Carta Incorrecta'));
    expect(screen.getByText(/No coincide con Analisis/i)).toBeInTheDocument();
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('4000 / 4000 HP');

    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('button', { name: 'Atacar con Carta Incorrecta' })).not.toBeInTheDocument();
  });

  test('un acierto fuerte daña al atacante y ofrece el contraataque opcional', () => {
    iniciarJuego();

    fireEvent.click(screen.getByText('Carta Correcta'));

    expect(screen.getByText(/Acierto fuerte/i)).toBeInTheDocument();
    expect(screen.getByTestId('hp-atacante')).toHaveTextContent('8000 / 8000 HP');
    fireEvent.click(screen.getByRole('button', { name: 'Atacar con Carta Correcta' }));

    expect(screen.getByTestId('hp-atacante')).toHaveTextContent('5500 / 8000 HP');
    expect(screen.getByText('¡Contraatacar!')).toBeInTheDocument();
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('4000 / 4000 HP');
    expect(screen.getByText('Skills en CV (2)')).toBeInTheDocument();
  });

  test('el acierto débil daña al atacante y aplica rebote naranja antes de su respuesta', () => {
    const cartaDebil: CartaSkill = { ...testCartas[0], atk: 1500 };
    const manoConAciertoDebil = [cartaDebil, ...testCartas.slice(1)];
    iniciarJuego(manoConAciertoDebil);
    usarCarta('Carta Correcta');

    expect(screen.getByTestId('hp-atacante')).toHaveTextContent('6500 / 8000 HP');
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3500 / 4000 HP');
    expect(screen.getAllByText(/MITIGACIÓN A MEDIAS/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Recibes 500 de daño por la diferencia de poder/i)).toBeInTheDocument();
    expect(screen.queryByText(/10%/i)).not.toBeInTheDocument();
    expect(screen.getByText('¡Contraatacar!')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Terminar Turno'));
    avanzarMensaje(/Terminas tu turno/i);
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3300 / 4000 HP');
    avanzarMensaje(/Recibes 200 HP de daño\./i);
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });

  test('usar el contraataque resta su ATK y después el atacante responde con 200 HP', () => {
    iniciarJuego();
    usarCarta('Carta Correcta');
    fireEvent.click(screen.getByText('¡Contraatacar!'));

    expect(screen.getByText('¡CONTRAATAQUE!')).toBeInTheDocument();
    expect(screen.getByTestId('hp-atacante')).toHaveTextContent('3500 / 8000 HP');

    avanzarMensaje(/Contraataque directo/i);
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3800 / 4000 HP');
    expect(screen.getByText(/TURNO DEL ATACANTE/i)).toBeInTheDocument();
    avanzarMensaje(/Recibes 200 HP de daño\./i);
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });

  test('omitir el contraataque deja el HP del atacante igual y da paso a su respuesta', () => {
    iniciarJuego();
    usarCarta('Carta Correcta');
    fireEvent.click(screen.getByText('Terminar Turno'));

    expect(screen.getByTestId('hp-atacante')).toHaveTextContent('5500 / 8000 HP');
    avanzarMensaje(/Terminas tu turno/i);
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3800 / 4000 HP');
    expect(screen.getByText(/TURNO DEL ATACANTE/i)).toBeInTheDocument();
    avanzarMensaje(/Recibes 200 HP de daño\./i);
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });

  test('ceder da el ATK completo y entrega una carta si se sobrevive y hay espacio', () => {
    iniciarJuego();
    usarCarta('Carta Correcta');
    fireEvent.click(screen.getByText('Terminar Turno'));
    avanzarMensaje(/Terminas tu turno/i);
    avanzarMensaje(/Recibes 200 HP de daño\./i);
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3800 / 4000 HP');

    fireEvent.click(screen.getByText('Ceder'));

    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('1800 / 4000 HP');
    expect(screen.getByText('Skills en CV (1)')).toBeInTheDocument();
    expect(screen.getByText(/Recibes una carta por ceder el turno/i)).toBeInTheDocument();
  });

  test('roba una carta gratis cada dos ataques del contrincante si hay espacio', () => {
    iniciarJuego();
    usarCarta('Carta Correcta');
    fireEvent.click(screen.getByText('Terminar Turno'));
    avanzarMensaje(/Terminas tu turno/i);
    avanzarMensaje(/Recibes 200 HP de daño\./i);

    usarCarta('Carta Incorrecta');
    fireEvent.click(screen.getByText('Terminar Turno'));
    avanzarMensaje(/Terminas tu turno/i);

    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('2600 / 4000 HP');
    expect(screen.getByText('Skills en CV (1)')).toBeInTheDocument();
    expect(screen.getByText('Carta del mazo')).toBeInTheDocument();
    expect(screen.getByText(/carta gratis por completar dos rondas de ataque/i)).toBeInTheDocument();
  });

  test('ceder el turno aplica el ATK del problema y luego muestra el problema siguiente', () => {
    iniciarJuego();
    fireEvent.click(screen.getByText('Ceder'));

    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('2000 / 4000 HP');
    expect(screen.getByText(/TURNO DEL ATACANTE/i)).toBeInTheDocument();
    avanzarMensaje(/Recibes 2000 HP de daño\./i);
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });

  test('al agotarse el tiempo se aplica el ATK del problema y luego cambia el problema', () => {
    iniciarJuego();
    avanzarTiempo(20000);
    avanzarTiempo(0);

    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('2000 / 4000 HP');
    avanzarMensaje(/Recibes 2000 HP de daño\./i);
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });

  test('la curación recupera HP y termina su efecto sin iniciar un ataque enemigo', () => {
    iniciarJuego();
    fireEvent.click(screen.getByText('Ceder'));
    avanzarMensaje(/Recibes 2000 HP de daño\./i);
    usarCarta('Curación', 'Usar carta');

    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3000 / 4000 HP');
    expect(screen.getByText(/EFECTO MÁGICO/i)).toBeInTheDocument();
    avanzarMensaje(/Recuperas 1000 HP/i);
    expect(screen.getByTestId('hp-jugador')).toHaveTextContent('3000 / 4000 HP');
    expect(screen.getByText('Problema 2')).toBeInTheDocument();
  });
});
