export type SkillType = 'Analisis' | 'QA' | 'Backend' | 'BaseDeDatos' | 'Gestion' | 'Soporte' | 'Automatizacion' | 'Seguridad' | 'DevOps';
export type EfectoType = 'ataque' | 'cura' | 'skip' | 'contraataque';

export interface Problema {
  id: number;
  titulo: string;
  descripcion: string;
  solucionReal: string;
  skillRequerida: SkillType;
  atk: number;
}

export interface CartaSkill {
  id: number;
  nombre: string;
  tipo: SkillType;
  efecto: EfectoType;
  descripcion: string;
  icono: string;
  atk: number;
  valorEfecto?: number;
}

export const problemas: Problema[] = [
  {
    id: 1,
    titulo: "El Requisito Fantasma",
    descripcion: "El cliente pide una funcionalidad nueva, pero los requisitos son ambiguos. El equipo no sabe por dónde empezar y el sprint está en riesgo.",
    solucionReal: "Lideré una sesión de levantamiento de requisitos, documenté las historias de usuario con criterios de aceptación claros y logramos alinear al equipo.",
    skillRequerida: 'Analisis',
    atk: 2000,
  },
  {
    id: 2,
    titulo: "La Regresión Infinita",
    descripcion: "Cada release es un dolor de cabeza: el equipo de QA tarda 3 días probando manualmente. Los errores llegan a producción.",
    solucionReal: "Implementé una suite de pruebas E2E con TypeScript y Playwright que redujo el tiempo de regresión a 2 horas y detectó 15 bugs críticos.",
    skillRequerida: 'Automatizacion',
    atk: 2200,
  },
  {
    id: 3,
    titulo: "La Consulta Asesina",
    descripcion: "La base de datos se cae cada vez que los usuarios generan un reporte. La consulta SQL está mal optimizada y bloquea las tablas.",
    solucionReal: "Analicé el plan de ejecución, reescribí la consulta, agregué los índices correctos y la base de datos volvió a volar.",
    skillRequerida: 'BaseDeDatos',
    atk: 3000,
  },
  {
    id: 4,
    titulo: "El Bug Escurridizo",
    descripcion: "Una funcionalidad crítica falla en producción, pero los reportes son vagos y el equipo de desarrollo no puede reproducir el error.",
    solucionReal: "Diseñé un plan de pruebas específico, analicé los logs y encontré una condición de carrera en la base de datos que causaba el fallo intermitente.",
    skillRequerida: 'QA',
    atk: 2500,
  },
  {
    id: 5,
    titulo: "El Reporte del Cliente",
    descripcion: "El cliente necesita un dashboard con métricas de ventas en tiempo real, pero los datos están dispersos en diferentes sistemas.",
    solucionReal: "Extraje los datos con Pentaho (Spoon), los transformé y construí un dashboard interactivo en Power BI que el cliente adoró.",
    skillRequerida: 'Analisis',
    atk: 2600,
  },
  {
    id: 6,
    titulo: "El Sprint Descontrolado",
    descripcion: "El equipo está desmotivado, las tareas se acumulan y el cliente presiona por una entrega que parece imposible.",
    solucionReal: "Facilité una reunión de retrospectiva, priorizamos las tareas críticas según el valor de negocio (Kanban) y logramos entregar un MVP a tiempo.",
    skillRequerida: 'Gestion',
    atk: 2000,
  },
  {
    id: 7,
    titulo: "La Auditoría Sorpresa",
    descripcion: "Llega una auditoría de calidad y necesitan demostrar que el sistema cumple con todos los estándares y la documentación está al día.",
    solucionReal: "Organicé la documentación (Markdown/FastAPI), demostré la trazabilidad de los requisitos y pasamos la auditoría con cero observaciones.",
    skillRequerida: 'Seguridad',
    atk: 2400,
  },
  {
    id: 8,
    titulo: "El Despliegue Bloqueado",
    descripcion: "El pipeline falla antes de publicar una versión y el equipo no identifica qué cambio rompió la compilación.",
    solucionReal: "Revisé los artefactos y los registros del pipeline, corregí la configuración y automatizé una validación previa al despliegue.",
    skillRequerida: 'Automatizacion',
    atk: 2400,
  },
  {
    id: 9,
    titulo: "La Reunión sin Acuerdos",
    descripcion: "Producto y desarrollo tienen prioridades distintas y el equipo no sabe qué alcance debe entregar primero.",
    solucionReal: "Facilité una reunión de equipo, acordamos prioridades y responsabilidades, y dejamos criterios de aceptación compartidos.",
    skillRequerida: 'Gestion',
    atk: 2200,
  },
  {
    id: 10,
    titulo: "Los Permisos Expuestos",
    descripcion: "Una revisión detecta que usuarios sin autorización pueden consultar información sensible de otros clientes.",
    solucionReal: "Audité los roles, apliqué el principio de mínimo privilegio y añadí pruebas para verificar el acceso a cada recurso.",
    skillRequerida: 'Seguridad',
    atk: 2700,
  },
  {
    id: 11,
    titulo: "La API Saturada",
    descripcion: "Un endpoint tarda demasiado y deja de responder cuando varios servicios consultan los mismos datos.",
    solucionReal: "Identifiqué las consultas más costosas, reduje llamadas innecesarias y añadí límites y métricas para estabilizar el servicio.",
    skillRequerida: 'Backend',
    atk: 2600,
  }
];

export const cartas: CartaSkill[] = [
  // --- CARTAS DE ATAQUE: ANÁLISIS ---
  {
    id: 1, nombre: "Análisis Básico", tipo: 'Analisis', efecto: 'ataque',
    descripcion: "Lee y comprende los requisitos del cliente.", icono: "📝", atk: 1500,
  },
  {
    id: 2, nombre: "Análisis Funcional", tipo: 'Analisis', efecto: 'ataque',
    descripcion: "Documenta historias de usuario y criterios de aceptación.", icono: "📋", atk: 2200,
  },
  {
    id: 3, nombre: "Análisis de Datos", tipo: 'Analisis', efecto: 'ataque',
    descripcion: "Usa Power BI y Pentaho para visualizar el negocio.", icono: "📊", atk: 2800,
  },
  // --- CARTAS DE ATAQUE: BASE DE DATOS ---
  {
    id: 4, nombre: "SELECT Básico", tipo: 'BaseDeDatos', efecto: 'ataque',
    descripcion: "Lanza una consulta simple para obtener los datos.", icono: "🔍", atk: 1500,
  },
  {
    id: 5, nombre: "JOINs y Subconsultas", tipo: 'BaseDeDatos', efecto: 'ataque',
    descripcion: "Combina tablas para obtener información compleja.", icono: "🔗", atk: 2200,
  },
  {
    id: 6, nombre: "Optimización SQL", tipo: 'BaseDeDatos', efecto: 'ataque',
    descripcion: "Usa Window Functions y CTEs para destruir la lentitud.", icono: "⚡", atk: 3000,
  },
  // --- CARTAS DE ATAQUE: QA ---
  {
    id: 7, nombre: "Pruebas Manuales", tipo: 'QA', efecto: 'ataque',
    descripcion: "Sigue los pasos del plan de pruebas y reporta bugs.", icono: "🔎", atk: 1500,
  },
  {
    id: 8, nombre: "Auditoría de Calidad", tipo: 'QA', efecto: 'ataque',
    descripcion: "Diseña casos de prueba y analiza logs para encontrar el error.", icono: "🧪", atk: 2200,
  },
  {
    id: 9, nombre: "Testing de Rendimiento", tipo: 'QA', efecto: 'ataque',
    descripcion: "Usa JMeter para simular carga masiva y encontrar el punto de quiebre.", icono: "🚀", atk: 2800,
  },
  // --- CARTAS DE ATAQUE: AUTOMATIZACIÓN ---
  {
    id: 10, nombre: "Automatización Básica", tipo: 'Automatizacion', efecto: 'ataque',
    descripcion: "Script simple para automatizar tareas repetitivas.", icono: "⚙️", atk: 1500,
  },
  {
    id: 11, nombre: "Playwright E2E", tipo: 'Automatizacion', efecto: 'ataque',
    descripcion: "Pruebas end-to-end con TypeScript para flujos completos.", icono: "🎭", atk: 2400,
  },
  {
    id: 12, nombre: "Pipeline CI/CD", tipo: 'Automatizacion', efecto: 'ataque',
    descripcion: "Integra las pruebas en el pipeline para que se ejecuten solas.", icono: "🔄", atk: 2900,
  },
  // --- CARTAS DE ATAQUE: BACKEND ---
  {
    id: 13, nombre: "WordPress & PHP", tipo: 'Backend', efecto: 'ataque',
    descripcion: "Crea funcionalidades, plugins o integraciones en WordPress.", icono: "🌐", atk: 1600,
  },
  {
    id: 14, nombre: "Refactorización Legacy", tipo: 'Backend', efecto: 'ataque',
    descripcion: "Limpia el código espagueti y moderniza sistemas antiguos.", icono: "🧹", atk: 2300,
  },
  {
    id: 15, nombre: "API con Symfony", tipo: 'Backend', efecto: 'ataque',
    descripcion: "Crea APIs robustas y escalables con el framework Symfony (PHP).", icono: "🎼", atk: 2700,
  },
  {
    id: 16, nombre: "API con FastAPI", tipo: 'Backend', efecto: 'ataque',
    descripcion: "Crea endpoints documentados y listos para producción con Python.", icono: "🐍", atk: 2700,
  },
  // --- CARTAS DE ATAQUE: SEGURIDAD ---
  {
    id: 17, nombre: "Análisis de Vulnerabilidades", tipo: 'Seguridad', efecto: 'ataque',
    descripcion: "Revisa la aplicación y encuentra brechas de seguridad FA/QA.", icono: "🛡️", atk: 2400,
  },
  // --- CARTAS DE ATAQUE: GESTIÓN ---
  {
    id: 18, nombre: "Kanban/Scrum", tipo: 'Gestion', efecto: 'ataque',
    descripcion: "Organiza al equipo y prioriza las tareas según el valor.", icono: "📊", atk: 2100,
  },
  // --- CARTAS DE ATAQUE: DEVOPS ---
  {
    id: 19, nombre: "Docker & Linux Bash", tipo: 'DevOps', efecto: 'ataque',
    descripcion: "Monta contenedores y maneja la consola como un experto.", icono: "🐳", atk: 2700,
  },
  // --- CARTAS DE ATAQUE: API TESTING ---
  {
    id: 20, nombre: "Pruebas de API", tipo: 'QA', efecto: 'ataque',
    descripcion: "Lanza peticiones HTTP, valida respuestas y encuentra errores en los endpoints.",
    icono: "📬", atk: 2500,
  },
  // --- CARTAS DE ATAQUE: MIGRACIÓN DB ---
  {
    id: 21, nombre: "Migración MySQL/MariaDB", tipo: 'BaseDeDatos', efecto: 'ataque',
    descripcion: "Migra esquemas, ajusta motores y asegura la integridad de los datos.",
    icono: "🐬", atk: 2600,
  },
  // --- CARTAS DE ATAQUE: ETL ---
  {
    id: 22, nombre: "ETL con Pentaho", tipo: 'BaseDeDatos', efecto: 'ataque',
    descripcion: "Extrae, transforma y carga datos de múltiples fuentes para limpiar el caos.",
    icono: "🔄", atk: 2700,
  },

  // --- CARTAS COMODÍN (SOPORTE) ---
  {
    id: 23, nombre: "Poción de Experiencia", tipo: 'Soporte', efecto: 'cura',
    descripcion: "Más de 10 años de experiencia restauran tu HP y calman los nervios.",
    icono: "🧪", atk: 0, valorEfecto: 1500,
  },
  {
    id: 24, nombre: "Mentoría y Docencia", tipo: 'Soporte', efecto: 'cura',
    descripcion: "Enseñar te da claridad mental. Recupera 1000 HP y calma al equipo.",
    icono: "👨‍🏫", atk: 0, valorEfecto: 1000,
  },
  {
    id: 25, nombre: "Migración con Frappe/ERP", tipo: 'Soporte', efecto: 'skip',
    descripcion: "Migra el sistema de gestión sin afectar a los usuarios. Evita el problema actual.",
    icono: "🏢", atk: 0,
  },
  {
    id: 26, nombre: "Pergamino de Refactorización", tipo: 'Soporte', efecto: 'skip',
    descripcion: "Resuelve conflictos y mergea la rama sin miedo. Evita el problema actual.",
    icono: "📜", atk: 0,
  },
  {
    id: 27, nombre: "Documentación Swagger", tipo: 'Soporte', efecto: 'skip',
    descripcion: "Si la API está documentada, el problema es más fácil de resolver. Salta el problema actual.",
    icono: "📖", atk: 0,
  },
  {
    id: 28, nombre: "Contraataque Táctico", tipo: 'Soporte', efecto: 'contraataque',
    descripcion: "Usa tus certificaciones para infligir daño directo y terminar el turno.",
    icono: "⚡", atk: 2000,
  },
  {
    id: 29, nombre: "Estudiar el Tema", tipo: 'Soporte', efecto: 'skip',
    descripcion: "Repasas el tema antes de responder. Superas el problema actual y preparas el siguiente turno.",
    icono: "📚", atk: 0,
  },
  {
    id: 30, nombre: "Reunión de Equipo", tipo: 'Soporte', efecto: 'skip',
    descripcion: "Alineas al equipo y acuerdas el siguiente paso. Evitas responder este problema ahora.",
    icono: "👥", atk: 0,
  },
  {
    id: 31, nombre: "Historias de Usuario", tipo: 'Analisis', efecto: 'ataque',
    descripcion: "Convierte necesidades ambiguas en historias claras y criterios de aceptación.",
    icono: "🗒️", atk: 1900,
  },
  {
    id: 32, nombre: "Suite de Regresión", tipo: 'QA', efecto: 'ataque',
    descripcion: "Comprueba los flujos críticos después de cada cambio y detecta regresiones.",
    icono: "🧰", atk: 2600,
  },
  {
    id: 33, nombre: "Índices y EXPLAIN", tipo: 'BaseDeDatos', efecto: 'ataque',
    descripcion: "Analiza el plan de ejecución y optimiza índices para acelerar las consultas.",
    icono: "🗃️", atk: 2800,
  },
  {
    id: 34, nombre: "Control de Acceso", tipo: 'Seguridad', efecto: 'ataque',
    descripcion: "Aplica mínimo privilegio y valida permisos en cada recurso protegido.",
    icono: "🔐", atk: 2600,
  },
  {
    id: 35, nombre: "Revisión de Código", tipo: 'Backend', efecto: 'ataque',
    descripcion: "Detecta errores, riesgos y mejoras antes de integrar los cambios.",
    icono: "🧑‍💻", atk: 2300,
  },
  {
    id: 36, nombre: "Sprint Planning", tipo: 'Gestion', efecto: 'ataque',
    descripcion: "Prioriza el trabajo y acuerda un objetivo de sprint alcanzable.",
    icono: "🗓️", atk: 2300,
  },
  {
    id: 37, nombre: "Observabilidad", tipo: 'DevOps', efecto: 'ataque',
    descripcion: "Usa métricas, logs y alertas para anticipar fallos en producción.",
    icono: "📈", atk: 2500,
  },
  {
    id: 38, nombre: "Pruebas de Contrato API", tipo: 'QA', efecto: 'ataque',
    descripcion: "Verifica que productores y consumidores respeten el contrato de la API.",
    icono: "🔌", atk: 2400,
  }
];
