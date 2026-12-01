/**
 * Configuración centralizada de identidad institucional (Marca Blanca).
 * Modifique este único archivo para adaptar la plataforma a cualquier establecimiento cliente.
 */

export interface InstitutionPalette {
  /** Azul marino institucional (barra lateral, encabezados y acciones primarias) */
  primary: string;
  /** Variante de interacción hover del color primario */
  primaryHover: string;
  /** Tinte muy suave del primario para fondos de selección */
  primarySubtle: string;
  /** Vino / pizarra institucional para alertas académicas y énfasis secundario */
  secondary: string;
  /** Tinte suave del secundario */
  secondarySubtle: string;
  /** Dorado mate reservado para escudo, líneas de distinción y acentos sutiles */
  accent: string;
  /** Tinte suave del dorado */
  accentSubtle: string;
  /** Lienzo neutral dominante */
  canvas: string;
  /** Superficie de tarjetas y tablas */
  surface: string;
  /** Bordes estructurales de 1px */
  border: string;
}

export interface InstitutionConfig {
  id: string;
  name: string;
  shortName: string;
  monogram: string;
  motto: string;
  levelAndCycle: string;
  academicYear: number;
  gradeLabel: string;
  sectionLabel: string;
  country: string;
  mineducCode: string;
  address: string;
  secretaryPhone: string;
  secretaryHours: string;
  emailDomain: string;
  exportFilePrefix: string;
  /**
   * Ruta o URL al logotipo/escudo oficial (ej. "/assets/escudo-colegio.png").
   * Si es null o falla la carga, se renderiza automáticamente el escudo heráldico SVG de respaldo.
   */
  logoUrl: string | null;
  directorName: string;
  directorTitle: string;
  secretaryName: string;
  secretaryTitle: string;
  palette: InstitutionPalette;
  evaluationRules: {
    scaleMin: number;
    scaleMax: number;
    passingGrade: number;
    maxZone: number;
    maxExam: number;
  };
}

export const INSTITUTION_CONFIG: InstitutionConfig = {
  id: 'colegio-san-rafael-gt',
  name: 'Colegio San Rafael',
  shortName: 'San Rafael',
  monogram: 'CSR',
  motto: 'Disciplina, Ciencia y Virtud',
  levelAndCycle: 'Nivel Medio · Ciclo Diversificado',
  academicYear: 2026,
  gradeLabel: '4to. Bachillerato en Ciencias y Letras',
  sectionLabel: 'Sección "A"',
  country: 'Guatemala',
  mineducCode: '01-01-4829-46',
  address: '6a. Avenida 14-28, Zona 10, Ciudad de Guatemala',
  secretaryPhone: '+502 2368-4210',
  secretaryHours: 'Lunes a viernes, 07:00 a 15:30 h',
  emailDomain: 'colegiosanrafael.edu.gt',
  exportFilePrefix: 'CSR_2026',
  logoUrl: null,
  directorName: 'M.A. Ernesto Valladares Pineda',
  directorTitle: 'Director Técnico Administrativo',
  secretaryName: 'Licda. Claudia Maribel Orozco',
  secretaryTitle: 'Secretaria y Registro Académico',
  palette: {
    primary: '#10243E',
    primaryHover: '#19355A',
    primarySubtle: '#EDF1F7',
    secondary: '#6B1D2F',
    secondarySubtle: '#F9EFF1',
    accent: '#A88438',
    accentSubtle: '#FBF6EA',
    canvas: '#F5F6F8',
    surface: '#FFFFFF',
    border: '#DCE1E8',
  },
  evaluationRules: {
    scaleMin: 0,
    scaleMax: 100,
    passingGrade: 60,
    maxZone: 70,
    maxExam: 30,
  },
};

/**
 * Inyecta la paleta de INSTITUTION_CONFIG como variables CSS en el documento raíz.
 */
export function applyInstitutionTheme(config: InstitutionConfig = INSTITUTION_CONFIG): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const { palette } = config;
  root.style.setProperty('--inst-primary', palette.primary);
  root.style.setProperty('--inst-primary-hover', palette.primaryHover);
  root.style.setProperty('--inst-primary-subtle', palette.primarySubtle);
  root.style.setProperty('--inst-secondary', palette.secondary);
  root.style.setProperty('--inst-secondary-subtle', palette.secondarySubtle);
  root.style.setProperty('--inst-accent', palette.accent);
  root.style.setProperty('--inst-accent-subtle', palette.accentSubtle);
  root.style.setProperty('--inst-canvas', palette.canvas);
  root.style.setProperty('--inst-surface', palette.surface);
  root.style.setProperty('--inst-border', palette.border);
}
