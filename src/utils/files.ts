import { INSTITUTION_CONFIG } from '../config/institutionConfig';

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCsvFile(baseName: string, csvContent: string): void {
  const safeBase = baseName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `${INSTITUTION_CONFIG.exportFilePrefix}_${safeBase}_${dateStamp}.csv`;
  downloadTextFile(filename, csvContent, 'text/csv;charset=utf-8');
}

export function downloadSubmissionFile(fileName: string, fileDataUrl?: string | null): void {
  if (fileDataUrl && fileDataUrl.startsWith('data:')) {
    const link = document.createElement('a');
    link.href = fileDataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const content = [
    `${INSTITUTION_CONFIG.name} — Registro de Entrega Estudiantil`,
    `Archivo adjunto: ${fileName}`,
    `Ciclo lectivo: ${INSTITUTION_CONFIG.academicYear}`,
    '',
    'Documento registrado en la plataforma académica institucional.',
  ].join('\n');

  downloadTextFile(fileName.endsWith('.txt') ? fileName : `${fileName}.txt`, content);
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.slice(0, 10).split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}
