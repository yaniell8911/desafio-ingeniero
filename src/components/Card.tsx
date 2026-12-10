"use client";

import { motion } from 'framer-motion';
import { CartaSkill, SkillType } from '@/data/duelData';

const etiquetasTipo: Record<SkillType, string> = {
  Analisis: 'Análisis',
  QA: 'QA',
  Backend: 'Backend',
  BaseDeDatos: 'Base de Datos',
  Gestion: 'Gestión',
  Soporte: 'Soporte',
  Automatizacion: 'Automatización',
  Seguridad: 'Seguridad',
  DevOps: 'DevOps',
};

interface CardProps {
  carta: CartaSkill;
  onClick: (carta: CartaSkill, elemento: HTMLElement) => void;
  disabled?: boolean;
  compact?: boolean;
}

export default function Card({ carta, onClick, disabled, compact = false }: CardProps) {
  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.05, rotateZ: 2 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={(event) => !disabled && onClick(carta, event.currentTarget)}
      // AÑADIMOS transform-gpu y will-change-transform para evitar el desenfoque
      data-skill-type={carta.tipo}
      className={`skill-card relative ${compact ? 'game-card p-1.5 border-2' : 'w-48 h-72 p-2 border-4'} bg-[#d5c39d] border-[#8b6d3f] rounded-lg shadow-2xl cursor-pointer flex flex-col transform-gpu will-change-transform ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      style={{ backfaceVisibility: 'hidden' }}
    >
      {/* Header de la carta */}
      <div className={`game-card-header bg-[#4a3b2c] text-white ${compact ? 'text-[9px] sm:text-[10px]' : 'text-xs'} p-1 rounded-t grid grid-cols-[minmax(0,1fr)_auto] items-start gap-1 font-bold shrink-0`}>
        <span className="min-w-0 text-left leading-tight" style={{ overflowWrap: 'anywhere' }}>{carta.nombre}</span>
        <span className="shrink-0 whitespace-nowrap text-right leading-tight">ATK/{carta.atk}</span>
      </div>
      
      {/* Imagen/Icono */}
      <div className={`game-card-image ${compact ? 'text-4xl' : 'h-24 text-5xl'} bg-[#f0e6d2] mt-1 flex items-center justify-center border-2 border-[#8b6d3f] shrink-0`}>
        {carta.icono}
      </div>

      {/* Descripción */}
      <div className={`game-card-description bg-[#fdfaf6] mt-1 ${compact ? 'p-1' : 'p-2'} border border-[#8b6d3f] text-black flex-1 flex flex-col overflow-hidden rounded-b`}>
        {/* Tipo de carta MÁS VISIBLE (Fondo oscuro) */}
        <div className="game-card-type bg-[#4a3b2c] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm mb-1 uppercase tracking-wider shrink-0 text-center w-full min-w-0 truncate">
          {etiquetasTipo[carta.tipo]}
        </div>
        {/* Texto MÁS GRANDE (text-[12px]) */}
        <p className={`flex-1 min-h-0 overflow-hidden leading-tight ${compact ? 'text-[10px] line-clamp-6' : 'text-[12px] line-clamp-5'} pr-1`}>
          {carta.descripcion}
        </p>
      </div>
    </motion.div>
  );
}
