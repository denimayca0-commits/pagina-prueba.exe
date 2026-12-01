import { INSTITUTION_CONFIG } from '../config/institutionConfig';
import type { AcademicDatabase, BimestreId, GradeEntry } from '../types/academic';

const domain = INSTITUTION_CONFIG.emailDomain;

export const CURRENT_SCHEMA_VERSION = 1;

export function createSeedDatabase(): AcademicDatabase {
  const students = [
    {
      id: 'st-01',
      carnet: '2026-4BA-001',
      fullName: 'Sofía Alejandra Morales Castillo',
      email: `smorales@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Ing. Jorge Eduardo Morales',
      guardianPhone: '+502 5514-8290',
      guardianEmail: 'jmorales.familia@gmail.com',
      solvency: 'al_dia' as const,
      solvencyNote: 'Colegiatura al día hasta el mes en curso.',
    },
    {
      id: 'st-02',
      carnet: '2026-4BA-002',
      fullName: 'Diego Andrés Estrada Barrios',
      email: `destrada@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Sra. Claudia Lorena Barrios',
      guardianPhone: '+502 4120-3318',
      guardianEmail: 'claudia.barrios@hotmail.com',
      solvency: 'pendiente' as const,
      solvencyNote: 'Pendiente cuota mensual vigente en tesorería.',
    },
    {
      id: 'st-03',
      carnet: '2026-4BA-003',
      fullName: 'María Fernanda Juárez Pineda',
      email: `mjuarez@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Lic. Mario Roberto Juárez',
      guardianPhone: '+502 5201-7412',
      guardianEmail: 'mrjuarez@yahoo.com',
      solvency: 'al_dia' as const,
      solvencyNote: 'Solvente en cuotas y laboratorio.',
    },
    {
      id: 'st-04',
      carnet: '2026-4BA-004',
      fullName: 'José Pablo Rodas Santizo',
      email: `jrodas@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Sr. Héctor Manuel Rodas',
      guardianPhone: '+502 5908-6124',
      guardianEmail: 'hrodas.gt@gmail.com',
      solvency: 'al_dia' as const,
      solvencyNote: 'Solvente en cuotas escolares.',
    },
    {
      id: 'st-05',
      carnet: '2026-4BA-005',
      fullName: 'Valeria Isabel Lemus Girón',
      email: `vlemus@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Dra. Sandra Patricia Girón',
      guardianPhone: '+502 4782-9901',
      guardianEmail: 'sgiron.med@gmail.com',
      solvency: 'al_dia' as const,
      solvencyNote: 'Pago anual anticipado registrado.',
    },
    {
      id: 'st-06',
      carnet: '2026-4BA-006',
      fullName: 'Sebastián Enrique López Sandoval',
      email: `slopez@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Sr. Carlos Enrique López',
      guardianPhone: '+502 5311-4092',
      guardianEmail: 'celopez.gt@outlook.com',
      solvency: 'pendiente' as const,
      solvencyNote: 'Convenio de pago en seguimiento con administración.',
    },
    {
      id: 'st-07',
      carnet: '2026-4BA-007',
      fullName: 'Camila Lucía Vásquez Monterroso',
      email: `cvasquez@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Licda. Silvia Roxana Monterroso',
      guardianPhone: '+502 4409-2275',
      guardianEmail: 'silvia.monterroso@gmail.com',
      solvency: 'al_dia' as const,
      solvencyNote: 'Colegiatura al día.',
    },
    {
      id: 'st-08',
      carnet: '2026-4BA-008',
      fullName: 'Alejandro Javier Méndez Ochoa',
      email: `amendez@${domain}`,
      grade: INSTITUTION_CONFIG.gradeLabel,
      section: INSTITUTION_CONFIG.sectionLabel,
      guardianName: 'Ing. Luis Fernando Méndez',
      guardianPhone: '+502 5820-1643',
      guardianEmail: 'lfmendez@gmail.com',
      solvency: 'al_dia' as const,
      solvencyNote: 'Colegiatura al día.',
    },
  ];

  const teachers = [
    {
      id: 'tc-01',
      code: 'DOC-101',
      fullName: 'Lic. Carlos Eduardo Méndez',
      email: `cmendez@${domain}`,
      specialty: 'Matemática y Física',
    },
    {
      id: 'tc-02',
      code: 'DOC-102',
      fullName: 'Licda. Ana Lucía Herrera',
      email: `aherrera@${domain}`,
      specialty: 'Lengua y Literatura',
    },
    {
      id: 'tc-03',
      code: 'DOC-103',
      fullName: 'Ing. Roberto Castellanos',
      email: `rcastellanos@${domain}`,
      specialty: 'Ciencias de la Computación',
    },
    {
      id: 'tc-04',
      code: 'DOC-104',
      fullName: 'Licda. Patricia Morales',
      email: `pmorales@${domain}`,
      specialty: 'Ciencias Sociales y Formación Ciudadana',
    },
  ];

  const courses = [
    {
      id: 'crs-mat',
      code: 'MAT-401',
      name: 'Matemática IV',
      teacherId: 'tc-01',
      weeklyHours: 5,
      room: 'Aula B-201',
      description: 'Álgebra superior, funciones polinomiales, trigonometría analítica e introducción a límites.',
    },
    {
      id: 'crs-fis',
      code: 'FIS-402',
      name: 'Física Fundamental',
      teacherId: 'tc-01',
      weeklyHours: 4,
      room: 'Laboratorio F-102',
      description: 'Cinemática en dos dimensiones, dinámica newtoniana, trabajo, energía y conservación.',
    },
    {
      id: 'crs-lit',
      code: 'LIT-403',
      name: 'Literatura Hispanoamericana',
      teacherId: 'tc-02',
      weeklyHours: 4,
      room: 'Aula B-204',
      description: 'Análisis crítico de movimientos literarios guatemaltecos e hispanoamericanos y redacción académica.',
    },
    {
      id: 'crs-com',
      code: 'COM-404',
      name: 'Ciencias de la Computación',
      teacherId: 'tc-03',
      weeklyHours: 4,
      room: 'Centro de Cómputo 2',
      description: 'Lógica algorítmica, estructuras de datos, modelado relacional y fundamentos de desarrollo web.',
    },
    {
      id: 'crs-soc',
      code: 'SOC-405',
      name: 'Estudios Sociales y Ciudadanía',
      teacherId: 'tc-04',
      weeklyHours: 3,
      room: 'Aula B-203',
      description: 'Historia contemporánea de Guatemala, marco constitucional, economía nacional e investigación social.',
    },
  ];

  const modules = [
    {
      id: 'mod-01',
      courseId: 'crs-mat',
      bimestre: 'B1' as BimestreId,
      order: 1,
      title: 'Funciones Polinomiales y Racionales',
      summary: 'Dominio, rango, asíntotas, factorización sintética y modelado gráfico de funciones.',
      topics: ['Teorema del residuo y factor', 'Gráficas de polinomios de grado n', 'Asíntotas verticales y horizontales'],
      updatedAt: '2026-02-04',
    },
    {
      id: 'mod-02',
      courseId: 'crs-mat',
      bimestre: 'B2' as BimestreId,
      order: 2,
      title: 'Identidades y Ecuaciones Trigonométricas',
      summary: 'Círculo unitario, funciones inversas y resolución de triángulos oblicuángulos.',
      topics: ['Identidades pitagóricas y de ángulo doble', 'Ley de senos y cosenos', 'Aplicaciones en topografía'],
      updatedAt: '2026-04-06',
    },
    {
      id: 'mod-03',
      courseId: 'crs-fis',
      bimestre: 'B1' as BimestreId,
      order: 1,
      title: 'Cinemática Vectorial y Movimiento Parabólico',
      summary: 'Descomposición vectorial, lanzamiento de proyectiles y análisis gráfico de velocidad.',
      topics: ['Suma analítica de vectores', 'Tiro horizontal y parabólico', 'Análisis experimental en laboratorio'],
      updatedAt: '2026-02-05',
    },
    {
      id: 'mod-04',
      courseId: 'crs-lit',
      bimestre: 'B1' as BimestreId,
      order: 1,
      title: 'Modernismo y Narrativa Guatemalteca del Siglo XX',
      summary: 'Lectura comentada de Enrique Gómez Carrillo, Miguel Ángel Asturias y Augusto Monterroso.',
      topics: ['Crónica modernista', 'Realismo mágico y estructura narrativa', 'Ensayo argumentativo formal'],
      updatedAt: '2026-02-03',
    },
    {
      id: 'mod-05',
      courseId: 'crs-com',
      bimestre: 'B1' as BimestreId,
      order: 1,
      title: 'Algoritmos Estructurados y Modelado de Datos',
      summary: 'Diseño modular de algoritmos, complejidad básica y normalización de tablas relacionales.',
      topics: ['Diagramas de flujo y pseudocódigo', 'Arreglos y búsqueda binaria', 'Entidad-relación y llaves primarias'],
      updatedAt: '2026-02-06',
    },
    {
      id: 'mod-06',
      courseId: 'crs-soc',
      bimestre: 'B1' as BimestreId,
      order: 1,
      title: 'Estado de Derecho e Institucionalidad en Guatemala',
      summary: 'Constitución Política de la República, separación de poderes y participación ciudadana.',
      topics: ['Garantías constitucionales', 'Organismos del Estado', 'Acuerdos de Paz y desarrollo local'],
      updatedAt: '2026-02-04',
    },
  ];

  const guides = [
    {
      id: 'gd-01',
      courseId: 'crs-mat',
      moduleId: 'mod-01',
      bimestre: 'B1' as BimestreId,
      title: 'Guía Práctica No. 1: División Sintética y Ceros Racionales',
      description: 'Compendio de 20 ejercicios graduados con ejemplos resueltos paso a paso.',
      fileName: 'MAT401_Guia01_DivisionSintetica.txt',
      content:
        'COLEGIO SAN RAFAEL — MATEMÁTICA IV\nGuía Práctica No. 1: División Sintética y Teorema de Ceros Racionales\n\nObjetivo: Aplicar el teorema del factor y la división sintética para factorizar polinomios de grado 3 y 4.\n\nInstrucciones:\n1. Determine los posibles ceros racionales p/q para cada polinomio.\n2. Verifique mediante división sintética y exprese la factorización completa.\n3. Trace el bosquejo indicando intersecciones con los ejes.\n\nEjercicios:\nA) P(x) = x^3 - 4x^2 + x + 6\nB) Q(x) = 2x^3 - 3x^2 - 11x + 6\nC) R(x) = x^4 - 5x^2 + 4',
      publishedAt: '2026-02-05',
    },
    {
      id: 'gd-02',
      courseId: 'crs-fis',
      moduleId: 'mod-03',
      bimestre: 'B1' as BimestreId,
      title: 'Protocolo de Laboratorio: Lanzamiento de Proyectiles',
      description: 'Procedimiento de toma de datos, cálculo de alcance máximo y propagación de error.',
      fileName: 'FIS402_Lab01_Proyectiles.txt',
      content:
        'COLEGIO SAN RAFAEL — FÍSICA FUNDAMENTAL\nProtocolo de Laboratorio No. 1: Movimiento Parabólico\n\nMateriales: Rampa inclinada, esfera metálica, cinta métrica, cronómetro digital y papel carbón.\n\nProcedimiento:\n1. Mida la altura inicial h con precisión de ±0.001 m.\n2. Realice cinco lanzamientos consecutivos registrando el alcance horizontal X.\n3. Calcule la velocidad inicial teórica y compárela con el valor experimental.',
      publishedAt: '2026-02-08',
    },
    {
      id: 'gd-03',
      courseId: 'crs-lit',
      moduleId: 'mod-04',
      bimestre: 'B1' as BimestreId,
      title: 'Rúbrica y Guía de Lectura: El Señor Presidente',
      description: 'Criterios formales de citación APA 7a. ed. y preguntas guía de análisis literario.',
      fileName: 'LIT403_GuiaLectura_Asturias.txt',
      content:
        'COLEGIO SAN RAFAEL — LITERATURA HISPANOAMERICANA\nGuía de Lectura Dirigida: Miguel Ángel Asturias\n\nAspectos a evaluar en el ensayo crítico:\n- Tesis argumentativa clara en el párrafo introductorio (3 pts)\n- Evidencia textual citada correctamente (5 pts)\n- Cohesión, ortografía y registro académico formal (4 pts)\n- Conclusión crítica original (3 pts)',
      publishedAt: '2026-02-10',
    },
    {
      id: 'gd-04',
      courseId: 'crs-com',
      moduleId: 'mod-05',
      bimestre: 'B1' as BimestreId,
      title: 'Manual de Normalización de Bases de Datos (1FN–3FN)',
      description: 'Casos prácticos de modelado entidad-relación y eliminación de redundancias.',
      fileName: 'COM404_Guia_Normalizacion_3FN.txt',
      content:
        'COLEGIO SAN RAFAEL — CIENCIAS DE LA COMPUTACIÓN\nManual Técnico: Formas Normales 1FN, 2FN y 3FN\n\n1FN: Atributos atómicos sin grupos repetitivos.\n2FN: Dependencia funcional completa respecto a la clave primaria.\n3FN: Eliminación de dependencias transitivas entre atributos no clave.',
      publishedAt: '2026-02-11',
    },
    {
      id: 'gd-05',
      courseId: 'crs-soc',
      moduleId: 'mod-06',
      bimestre: 'B1' as BimestreId,
      title: 'Guía de Análisis Constitucional — Artículos 1 al 46',
      description: 'Derechos humanos individuales y deberes cívicos en la Constitución de Guatemala.',
      fileName: 'SOC405_Guia_Constitucion.txt',
      content:
        'COLEGIO SAN RAFAEL — ESTUDIOS SOCIALES Y CIUDADANÍA\nAnálisis de la Parte Dogmática Constitucional\n\nInstrucciones:\nSeleccione tres artículos del Título II, Capítulo I y redacte un caso real donde se aplique la garantía constitucional correspondiente.',
      publishedAt: '2026-02-09',
    },
  ];

  const assignments = [
    {
      id: 'asg-mat-1',
      courseId: 'crs-mat',
      bimestre: 'B1' as BimestreId,
      title: 'Hoja de Trabajo No. 1: Factorización Polinomial',
      instructions: 'Resuelva los 12 ejercicios de la guía en formato ordenado y adjunte documento PDF o enlace a carpeta compartida.',
      dueDate: '2026-02-20',
      maxPoints: 15,
      createdAt: '2026-02-06',
    },
    {
      id: 'asg-mat-2',
      courseId: 'crs-mat',
      bimestre: 'B1' as BimestreId,
      title: 'Proyecto Aplicado: Gráfica de Funciones Racionales',
      instructions: 'Presente el análisis de dominio, asíntotas e intersecciones de 4 funciones racionales asignadas en clase.',
      dueDate: '2026-03-06',
      maxPoints: 15,
      createdAt: '2026-02-21',
    },
    {
      id: 'asg-fis-1',
      courseId: 'crs-fis',
      bimestre: 'B1' as BimestreId,
      title: 'Informe de Laboratorio: Tiro Parabólico',
      instructions: 'Incluya tabla de mediciones, cálculo de error porcentual y conclusiones fundamentadas.',
      dueDate: '2026-02-25',
      maxPoints: 20,
      createdAt: '2026-02-10',
    },
    {
      id: 'asg-lit-1',
      courseId: 'crs-lit',
      bimestre: 'B1' as BimestreId,
      title: 'Ensayo Crítico: Recursos Estilísticos en Asturias',
      instructions: 'Extensión de 1,000 a 1,200 palabras con citas textuales según guía de lectura.',
      dueDate: '2026-02-27',
      maxPoints: 20,
      createdAt: '2026-02-12',
    },
    {
      id: 'asg-com-1',
      courseId: 'crs-com',
      bimestre: 'B1' as BimestreId,
      title: 'Diagrama Entidad-Relación: Sistema Bibliotecario',
      instructions: 'Modele entidades, cardinalidades y llaves primarias/foráneas normalizadas hasta 3FN.',
      dueDate: '2026-03-02',
      maxPoints: 20,
      createdAt: '2026-02-14',
    },
    {
      id: 'asg-soc-1',
      courseId: 'crs-soc',
      bimestre: 'B1' as BimestreId,
      title: 'Cuadro Comparativo: Organismos del Estado',
      instructions: 'Compare funciones, integración y mecanismos de control mutuo entre Ejecutivo, Legislativo y Judicial.',
      dueDate: '2026-03-04',
      maxPoints: 15,
      createdAt: '2026-02-15',
    },
    {
      id: 'asg-mat-b2-1',
      courseId: 'crs-mat',
      bimestre: 'B2' as BimestreId,
      title: 'Taller de Identidades Trigonométricas',
      instructions: 'Demuestre las 10 identidades propuestas justificando cada paso algebraico.',
      dueDate: '2026-04-24',
      maxPoints: 15,
      createdAt: '2026-04-10',
    },
  ];

  // Realistic graded & pending submissions across the 8 students
  const submissions = [
    // MAT-401 Tarea 1 (15 pts)
    { id: 'sub-01', assignmentId: 'asg-mat-1', studentId: 'st-01', submittedAt: '2026-02-19', fileName: 'SofMorales_Hoja1_MAT401.pdf', fileUrl: null, studentComment: 'Ejercicios completos con gráficas anexas.', score: 15, teacherFeedback: 'Procedimiento impecable y presentación ordenada.', gradedAt: '2026-02-21' },
    { id: 'sub-02', assignmentId: 'asg-mat-1', studentId: 'st-02', submittedAt: '2026-02-20', fileName: null, fileUrl: 'https://drive.google.com/file/d/mat401-destrada-h1', studentComment: 'Adjunto enlace a carpeta de clase.', score: 7, teacherFeedback: 'Faltaron los incisos 8 al 12; revisar signos en división sintética.', gradedAt: '2026-02-22' },
    { id: 'sub-03', assignmentId: 'asg-mat-1', studentId: 'st-03', submittedAt: '2026-02-18', fileName: 'MJuarez_MAT401_H1.pdf', fileUrl: null, studentComment: 'Entregado a tiempo.', score: 13, teacherFeedback: 'Buen trabajo; verificar simplificación del ejercicio 9.', gradedAt: '2026-02-21' },
    { id: 'sub-04', assignmentId: 'asg-mat-1', studentId: 'st-04', submittedAt: '2026-02-20', fileName: 'JRodas_Hoja1.pdf', fileUrl: null, studentComment: '', score: 11, teacherFeedback: 'Satisfactorio; reforzar factorización por agrupación.', gradedAt: '2026-02-22' },
    { id: 'sub-05', assignmentId: 'asg-mat-1', studentId: 'st-05', submittedAt: '2026-02-19', fileName: 'VLemus_Hoja1_MAT.pdf', fileUrl: null, studentComment: '', score: 14, teacherFeedback: 'Excelente dominio del teorema del residuo.', gradedAt: '2026-02-21' },
    { id: 'sub-06', assignmentId: 'asg-mat-1', studentId: 'st-06', submittedAt: '2026-02-20', fileName: 'SLopez_Hoja1.pdf', fileUrl: null, studentComment: 'Tuve dificultad en los últimos dos.', score: 6, teacherFeedback: 'Necesita asesoría en división sintética; acudir a reforzamiento.', gradedAt: '2026-02-22' },
    { id: 'sub-07', assignmentId: 'asg-mat-1', studentId: 'st-07', submittedAt: '2026-02-19', fileName: 'CVasquez_Hoja1.pdf', fileUrl: null, studentComment: '', score: 12, teacherFeedback: 'Buen desarrollo analítico.', gradedAt: '2026-02-21' },
    { id: 'sub-08', assignmentId: 'asg-mat-1', studentId: 'st-08', submittedAt: '2026-02-20', fileName: 'AMendez_Hoja1.pdf', fileUrl: null, studentComment: '', score: 13, teacherFeedback: 'Correcto y ordenado.', gradedAt: '2026-02-21' },

    // MAT-401 Tarea 2 (15 pts) - st-01 hasn't submitted yet so Student Journey can test submission validation!
    { id: 'sub-09', assignmentId: 'asg-mat-2', studentId: 'st-02', submittedAt: '2026-03-06', fileName: 'DEstrada_Proyecto_Funciones.pdf', fileUrl: null, studentComment: 'Incluyo gráficas en GeoGebra.', score: 6, teacherFeedback: 'Asíntotas oblicuas incompletas.', gradedAt: '2026-03-08' },
    { id: 'sub-10', assignmentId: 'asg-mat-2', studentId: 'st-03', submittedAt: '2026-03-05', fileName: 'MJuarez_FuncionesRacionales.pdf', fileUrl: null, studentComment: '', score: 14, teacherFeedback: 'Muy completo.', gradedAt: '2026-03-07' },
    { id: 'sub-11', assignmentId: 'asg-mat-2', studentId: 'st-04', submittedAt: '2026-03-06', fileName: null, fileUrl: 'https://drive.google.com/file/d/jrodas-funciones', studentComment: 'Pendiente de revisión.', score: null, teacherFeedback: '', gradedAt: null },
    { id: 'sub-12', assignmentId: 'asg-mat-2', studentId: 'st-05', submittedAt: '2026-03-04', fileName: 'VLemus_Funciones.pdf', fileUrl: null, studentComment: '', score: 15, teacherFeedback: 'Excelente rigor matemático.', gradedAt: '2026-03-07' },
    { id: 'sub-13', assignmentId: 'asg-mat-2', studentId: 'st-06', submittedAt: '2026-03-06', fileName: 'SLopez_Proyecto.pdf', fileUrl: null, studentComment: 'Envío para revisión.', score: null, teacherFeedback: '', gradedAt: null },
    { id: 'sub-14', assignmentId: 'asg-mat-2', studentId: 'st-07', submittedAt: '2026-03-05', fileName: 'CVasquez_Funciones.pdf', fileUrl: null, studentComment: '', score: 13, teacherFeedback: 'Muy bien.', gradedAt: '2026-03-07' },
    { id: 'sub-15', assignmentId: 'asg-mat-2', studentId: 'st-08', submittedAt: '2026-03-05', fileName: 'AMendez_Funciones.pdf', fileUrl: null, studentComment: '', score: 12, teacherFeedback: 'Buen análisis de dominio.', gradedAt: '2026-03-07' },

    // FIS-402 Tarea 1 (20 pts)
    { id: 'sub-16', assignmentId: 'asg-fis-1', studentId: 'st-01', submittedAt: '2026-02-24', fileName: 'SMorales_LabProyectiles.pdf', fileUrl: null, studentComment: '', score: 19, teacherFeedback: 'Cálculo de incertidumbre muy preciso.', gradedAt: '2026-02-26' },
    { id: 'sub-17', assignmentId: 'asg-fis-1', studentId: 'st-02', submittedAt: '2026-02-25', fileName: 'DEstrada_LabFisica.pdf', fileUrl: null, studentComment: '', score: 10, teacherFeedback: 'Faltó propagación de error y unidades SI.', gradedAt: '2026-02-27' },
    { id: 'sub-18', assignmentId: 'asg-fis-1', studentId: 'st-03', submittedAt: '2026-02-24', fileName: 'MJuarez_Lab1.pdf', fileUrl: null, studentComment: '', score: 17, teacherFeedback: 'Excelente análisis gráfico.', gradedAt: '2026-02-26' },
    { id: 'sub-19', assignmentId: 'asg-fis-1', studentId: 'st-04', submittedAt: '2026-02-25', fileName: 'JRodas_Lab1.pdf', fileUrl: null, studentComment: '', score: 15, teacherFeedback: 'Buen informe.', gradedAt: '2026-02-27' },
    { id: 'sub-20', assignmentId: 'asg-fis-1', studentId: 'st-05', submittedAt: '2026-02-23', fileName: 'VLemus_Lab1.pdf', fileUrl: null, studentComment: '', score: 20, teacherFeedback: 'Sobresaliente.', gradedAt: '2026-02-26' },
    { id: 'sub-21', assignmentId: 'asg-fis-1', studentId: 'st-06', submittedAt: '2026-02-25', fileName: 'SLopez_Lab1.pdf', fileUrl: null, studentComment: '', score: 9, teacherFeedback: 'Revisar conversión de cm a m.', gradedAt: '2026-02-27' },
    { id: 'sub-22', assignmentId: 'asg-fis-1', studentId: 'st-07', submittedAt: '2026-02-24', fileName: 'CVasquez_Lab1.pdf', fileUrl: null, studentComment: '', score: 16, teacherFeedback: 'Correcto.', gradedAt: '2026-02-26' },
    { id: 'sub-23', assignmentId: 'asg-fis-1', studentId: 'st-08', submittedAt: '2026-02-25', fileName: 'AMendez_Lab1.pdf', fileUrl: null, studentComment: '', score: 17, teacherFeedback: 'Bien fundamentado.', gradedAt: '2026-02-26' },

    // LIT-403 Tarea 1 (20 pts)
    { id: 'sub-24', assignmentId: 'asg-lit-1', studentId: 'st-01', submittedAt: '2026-02-26', fileName: 'SMorales_EnsayoAsturias.docx', fileUrl: null, studentComment: '', score: 19, teacherFeedback: 'Argumentación sólida y excelente estilo.', gradedAt: '2026-03-01' },
    { id: 'sub-25', assignmentId: 'asg-lit-1', studentId: 'st-02', submittedAt: '2026-02-27', fileName: 'DEstrada_Ensayo.docx', fileUrl: null, studentComment: '', score: 14, teacherFeedback: 'Cuidar acentuación y estructura de citas.', gradedAt: '2026-03-01' },
    { id: 'sub-26', assignmentId: 'asg-lit-1', studentId: 'st-03', submittedAt: '2026-02-26', fileName: 'MJuarez_Ensayo.docx', fileUrl: null, studentComment: '', score: 18, teacherFeedback: 'Muy buen análisis textual.', gradedAt: '2026-03-01' },
    { id: 'sub-27', assignmentId: 'asg-lit-1', studentId: 'st-05', submittedAt: '2026-02-25', fileName: 'VLemus_Ensayo.docx', fileUrl: null, studentComment: '', score: 19, teacherFeedback: 'Destacada profundidad crítica.', gradedAt: '2026-03-01' },
    { id: 'sub-28', assignmentId: 'asg-lit-1', studentId: 'st-06', submittedAt: '2026-02-27', fileName: null, fileUrl: 'https://docs.google.com/document/d/slopez-ensayo', studentComment: '', score: 11, teacherFeedback: 'Desarrollar más la tesis central.', gradedAt: '2026-03-01' },
    { id: 'sub-29', assignmentId: 'asg-lit-1', studentId: 'st-07', submittedAt: '2026-02-26', fileName: 'CVasquez_Ensayo.docx', fileUrl: null, studentComment: '', score: 17, teacherFeedback: 'Buena redacción.', gradedAt: '2026-03-01' },

    // COM-404 Tarea 1 (20 pts)
    { id: 'sub-30', assignmentId: 'asg-com-1', studentId: 'st-01', submittedAt: '2026-03-01', fileName: 'SMorales_DER_Biblioteca.pdf', fileUrl: 'https://github.com/smorales/der-biblioteca', studentComment: 'Incluyo diagrama y script SQL base.', score: 20, teacherFeedback: 'Modelo limpio y correctamente normalizado.', gradedAt: '2026-03-03' },
    { id: 'sub-31', assignmentId: 'asg-com-1', studentId: 'st-02', submittedAt: '2026-03-02', fileName: 'DEstrada_DER.pdf', fileUrl: null, studentComment: '', score: 15, teacherFeedback: 'Separar tabla intermedia de préstamos.', gradedAt: '2026-03-03' },
    { id: 'sub-32', assignmentId: 'asg-com-1', studentId: 'st-03', submittedAt: '2026-03-01', fileName: 'MJuarez_DER.pdf', fileUrl: null, studentComment: '', score: 18, teacherFeedback: 'Excelente definición de claves.', gradedAt: '2026-03-03' },
    { id: 'sub-33', assignmentId: 'asg-com-1', studentId: 'st-04', submittedAt: '2026-03-02', fileName: 'JRodas_DER.pdf', fileUrl: null, studentComment: '', score: 17, teacherFeedback: 'Bien estructurado.', gradedAt: '2026-03-03' },
    { id: 'sub-34', assignmentId: 'asg-com-1', studentId: 'st-05', submittedAt: '2026-03-01', fileName: 'VLemus_DER.pdf', fileUrl: null, studentComment: '', score: 19, teacherFeedback: 'Muy buena normalización.', gradedAt: '2026-03-03' },
    { id: 'sub-35', assignmentId: 'asg-com-1', studentId: 'st-06', submittedAt: '2026-03-02', fileName: 'SLopez_DER.pdf', fileUrl: null, studentComment: '', score: 14, teacherFeedback: 'Definir cardinalidades explícitas.', gradedAt: '2026-03-03' },
    { id: 'sub-36', assignmentId: 'asg-com-1', studentId: 'st-07', submittedAt: '2026-03-01', fileName: 'CVasquez_DER.pdf', fileUrl: null, studentComment: '', score: 18, teacherFeedback: 'Correcto.', gradedAt: '2026-03-03' },
    { id: 'sub-37', assignmentId: 'asg-com-1', studentId: 'st-08', submittedAt: '2026-03-02', fileName: 'AMendez_DER.pdf', fileUrl: null, studentComment: '', score: 19, teacherFeedback: 'Excelente trabajo.', gradedAt: '2026-03-03' },

    // SOC-405 Tarea 1 (15 pts)
    { id: 'sub-38', assignmentId: 'asg-soc-1', studentId: 'st-01', submittedAt: '2026-03-03', fileName: 'SMorales_OrganismosEstado.pdf', fileUrl: null, studentComment: '', score: 14, teacherFeedback: 'Buena síntesis constitucional.', gradedAt: '2026-03-05' },
    { id: 'sub-39', assignmentId: 'asg-soc-1', studentId: 'st-02', submittedAt: '2026-03-04', fileName: 'DEstrada_Organismos.pdf', fileUrl: null, studentComment: '', score: 12, teacherFeedback: 'Ampliar mecanismo de interpelación.', gradedAt: '2026-03-05' },
    { id: 'sub-40', assignmentId: 'asg-soc-1', studentId: 'st-03', submittedAt: '2026-03-03', fileName: 'MJuarez_Organismos.pdf', fileUrl: null, studentComment: '', score: 15, teacherFeedback: 'Muy completo.', gradedAt: '2026-03-05' },
    { id: 'sub-41', assignmentId: 'asg-soc-1', studentId: 'st-04', submittedAt: '2026-03-04', fileName: 'JRodas_Organismos.pdf', fileUrl: null, studentComment: '', score: 13, teacherFeedback: 'Correcto.', gradedAt: '2026-03-05' },
    { id: 'sub-42', assignmentId: 'asg-soc-1', studentId: 'st-05', submittedAt: '2026-03-03', fileName: 'VLemus_Organismos.pdf', fileUrl: null, studentComment: '', score: 15, teacherFeedback: 'Excelente presentación.', gradedAt: '2026-03-05' },
    { id: 'sub-43', assignmentId: 'asg-soc-1', studentId: 'st-06', submittedAt: '2026-03-04', fileName: 'SLopez_Organismos.pdf', fileUrl: null, studentComment: '', score: 10, teacherFeedback: 'Citar artículos correspondientes.', gradedAt: '2026-03-05' },
    { id: 'sub-44', assignmentId: 'asg-soc-1', studentId: 'st-07', submittedAt: '2026-03-03', fileName: 'CVasquez_Organismos.pdf', fileUrl: null, studentComment: '', score: 14, teacherFeedback: 'Buen trabajo.', gradedAt: '2026-03-05' },
    { id: 'sub-45', assignmentId: 'asg-soc-1', studentId: 'st-08', submittedAt: '2026-03-04', fileName: 'AMendez_Organismos.pdf', fileUrl: null, studentComment: '', score: 13, teacherFeedback: 'Bien elaborado.', gradedAt: '2026-03-05' },
  ];

  // Construct grade entries (classZone + examScore) across B1–B4 for all 8 students × 5 courses
  // Engineered so st-02 (Diego) and st-06 (Sebastián) have realistic < 60 alerts in MAT-401 / FIS-402 in B1,
  // and st-04 (José Pablo) has an alert in LIT-403 in B1.
  const b1Presets: Record<string, Record<string, [number, number]>> = {
    'st-01': { 'crs-mat': [48, 28], 'crs-fis': [45, 27], 'crs-lit': [46, 28], 'crs-com': [48, 29], 'crs-soc': [50, 27] },
    'st-02': { 'crs-mat': [22, 16], 'crs-fis': [24, 18], 'crs-lit': [36, 21], 'crs-com': [38, 22], 'crs-soc': [40, 20] },
    'st-03': { 'crs-mat': [39, 25], 'crs-fis': [42, 24], 'crs-lit': [44, 26], 'crs-com': [43, 25], 'crs-soc': [46, 25] },
    'st-04': { 'crs-mat': [40, 22], 'crs-fis': [37, 21], 'crs-lit': [34, 20], 'crs-com': [42, 24], 'crs-soc': [42, 22] },
    'st-05': { 'crs-mat': [41, 29], 'crs-fis': [47, 28], 'crs-lit': [48, 29], 'crs-com': [48, 28], 'crs-soc': [51, 28] },
    'st-06': { 'crs-mat': [25, 17], 'crs-fis': [26, 16], 'crs-lit': [30, 17], 'crs-com': [36, 20], 'crs-soc': [39, 19] },
    'st-07': { 'crs-mat': [38, 24], 'crs-fis': [40, 24], 'crs-lit': [43, 25], 'crs-com': [41, 24], 'crs-soc': [44, 24] },
    'st-08': { 'crs-mat': [37, 23], 'crs-fis': [39, 25], 'crs-lit': [44, 23], 'crs-com': [43, 26], 'crs-soc': [45, 23] },
  };

  // B2-B4 realistic baseline entries for Consolidado Anual (I-IV)
  const otherBimestreBase: Record<string, [number, number]> = {
    'st-01': [63, 28],
    'st-02': [42, 18],
    'st-03': [58, 25],
    'st-04': [51, 21],
    'st-05': [65, 29],
    'st-06': [40, 17],
    'st-07': [56, 24],
    'st-08': [55, 24],
  };

  const gradeEntries: GradeEntry[] = [];
  const bimestreIds: BimestreId[] = ['B1', 'B2', 'B3', 'B4'];

  students.forEach((student, sIdx) => {
    courses.forEach((course, cIdx) => {
      bimestreIds.forEach((b, bIdx) => {
        if (b === 'B1') {
          const [cz, ex] = b1Presets[student.id][course.id];
          gradeEntries.push({
            id: `ge-${student.id}-${course.id}-${b}`,
            studentId: student.id,
            courseId: course.id,
            bimestre: b,
            classZone: cz,
            examScore: ex,
          });
        } else {
          const [baseZone, baseExam] = otherBimestreBase[student.id];
          // Deterministic slight variation per course and bimestre
          const offsetZone = ((sIdx + cIdx + bIdx) % 5) - 2;
          const offsetExam = ((sIdx * 2 + cIdx + bIdx) % 3) - 1;
          gradeEntries.push({
            id: `ge-${student.id}-${course.id}-${b}`,
            studentId: student.id,
            courseId: course.id,
            bimestre: b,
            classZone: Math.max(20, Math.min(68, baseZone + offsetZone)),
            examScore: Math.max(12, Math.min(30, baseExam + offsetExam)),
          });
        }
      });
    });
  });

  const announcements = [
    {
      id: 'ann-01',
      courseId: null,
      authorId: 'dir-01',
      authorName: INSTITUTION_CONFIG.directorName,
      authorRole: 'director' as const,
      title: 'Calendario de Evaluaciones del I Bimestre y Cierre de Zona',
      body: 'Se informa a estudiantes, padres de familia y claustro docente que las evaluaciones bimestrales se desarrollarán del 9 al 13 de marzo. El registro de zonas cierra el jueves 12 a las 15:00 h.',
      date: '2026-03-02',
      priority: 'importante' as const,
    },
    {
      id: 'ann-02',
      courseId: 'crs-mat',
      authorId: 'tc-01',
      authorName: 'Lic. Carlos Eduardo Méndez',
      authorRole: 'teacher' as const,
      title: 'Sesión de Reforzamiento Académico — Matemática IV',
      body: 'El miércoles de 13:30 a 14:30 h se impartirá clínica de resolución de problemas sobre funciones polinomiales y racionales en el Aula B-201.',
      date: '2026-03-03',
      priority: 'normal' as const,
    },
    {
      id: 'ann-03',
      courseId: 'crs-fis',
      authorId: 'tc-01',
      authorName: 'Lic. Carlos Eduardo Méndez',
      authorRole: 'teacher' as const,
      title: 'Uso obligatorio de bata y calculadora científica en Laboratorio',
      body: 'Para la práctica de dinámica newtoniana es indispensable portar bata blanca institucional, cuaderno de laboratorio y calculadora científica.',
      date: '2026-03-01',
      priority: 'normal' as const,
    },
    {
      id: 'ann-04',
      courseId: 'crs-com',
      authorId: 'tc-03',
      authorName: 'Ing. Roberto Castellanos',
      authorRole: 'teacher' as const,
      title: 'Actualización de Guía de Normalización 3FN',
      body: 'Ya está disponible en la sección de Guías el documento con ejemplos adicionales para el proyecto de base de datos relacional.',
      date: '2026-02-28',
      priority: 'normal' as const,
    },
  ];

  const attendanceDates = ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05'];
  const attendance = [];
  let attCounter = 1;
  for (const date of attendanceDates) {
    for (const course of courses.slice(0, 3)) {
      for (let i = 0; i < students.length; i++) {
        const st = students[i];
        let status: 'presente' | 'tardanza' | 'ausente' | 'justificada' = 'presente';
        let note = '';
        if (st.id === 'st-02' && date === '2026-03-03' && course.id === 'crs-mat') {
          status = 'ausente';
          note = 'Sin justificación presentada.';
        } else if (st.id === 'st-06' && date === '2026-03-04' && course.id === 'crs-fis') {
          status = 'tardanza';
          note = 'Ingreso 12 minutos después del inicio.';
        } else if (st.id === 'st-01' && date === '2026-03-04' && course.id === 'crs-lit') {
          status = 'justificada';
          note = 'Constancia médica entregada en secretaría.';
        } else if (st.id === 'st-04' && date === '2026-03-02' && course.id === 'crs-mat') {
          status = 'tardanza';
          note = 'Retraso en primer período.';
        }
        attendance.push({
          id: `att-${attCounter++}`,
          courseId: course.id,
          studentId: st.id,
          date,
          status,
          note,
        });
      }
    }
  }

  const bimestres = {
    B1: {
      id: 'B1' as BimestreId,
      label: 'I Bimestre',
      roman: 'I',
      dateRange: '19 ene – 13 mar 2026',
      isOpen: true,
      closedAt: null,
      closedBy: null,
    },
    B2: {
      id: 'B2' as BimestreId,
      label: 'II Bimestre',
      roman: 'II',
      dateRange: '16 mar – 22 may 2026',
      isOpen: true,
      closedAt: null,
      closedBy: null,
    },
    B3: {
      id: 'B3' as BimestreId,
      label: 'III Bimestre',
      roman: 'III',
      dateRange: '25 may – 31 jul 2026',
      isOpen: true,
      closedAt: null,
      closedBy: null,
    },
    B4: {
      id: 'B4' as BimestreId,
      label: 'IV Bimestre',
      roman: 'IV',
      dateRange: '03 ago – 16 oct 2026',
      isOpen: true,
      closedAt: null,
      closedBy: null,
    },
  };

  const schedule = [
    {
      id: 'sch-1',
      periodLabel: '1.er Período',
      timeRange: '07:15 – 08:05',
      coursesByDay: {
        Lunes: 'crs-mat',
        Martes: 'crs-fis',
        Miércoles: 'crs-mat',
        Jueves: 'crs-fis',
        Viernes: 'crs-mat',
      },
    },
    {
      id: 'sch-2',
      periodLabel: '2.do Período',
      timeRange: '08:05 – 08:55',
      coursesByDay: {
        Lunes: 'crs-mat',
        Martes: 'crs-fis',
        Miércoles: 'crs-lit',
        Jueves: 'crs-com',
        Viernes: 'crs-mat',
      },
    },
    {
      id: 'sch-3',
      periodLabel: '3.er Período',
      timeRange: '08:55 – 09:45',
      coursesByDay: {
        Lunes: 'crs-lit',
        Martes: 'crs-com',
        Miércoles: 'crs-lit',
        Jueves: 'crs-com',
        Viernes: 'crs-soc',
      },
    },
    {
      id: 'sch-recess',
      periodLabel: 'Receso',
      timeRange: '09:45 – 10:15',
      isRecess: true,
      coursesByDay: {
        Lunes: null,
        Martes: null,
        Miércoles: null,
        Jueves: null,
        Viernes: null,
      },
    },
    {
      id: 'sch-4',
      periodLabel: '4.to Período',
      timeRange: '10:15 – 11:05',
      coursesByDay: {
        Lunes: 'crs-com',
        Martes: 'crs-lit',
        Miércoles: 'crs-fis',
        Jueves: 'crs-soc',
        Viernes: 'crs-com',
      },
    },
    {
      id: 'sch-5',
      periodLabel: '5.to Período',
      timeRange: '11:05 – 11:55',
      coursesByDay: {
        Lunes: 'crs-soc',
        Martes: 'crs-soc',
        Miércoles: 'crs-fis',
        Jueves: 'crs-lit',
        Viernes: 'crs-lit',
      },
    },
  ];

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    students,
    teachers,
    courses,
    modules,
    guides,
    assignments,
    submissions,
    announcements,
    attendance,
    gradeEntries,
    bimestres,
    schedule,
  };
}
