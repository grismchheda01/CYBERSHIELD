export type FimIntegrityStatus =
  | 'INTEGRITY VERIFIED'
  | 'MODIFIED'
  | 'PENDING VERIFICATION'
  | 'NOT MONITORED';

export interface StagedFileItem {
  id: string;
  file: File;
  fileName: string;
  fileType: string;
  fileExtension: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  lastModifiedDate: string;
  uploadStatus: 'Ready for Hashing' | 'Hashing...' | 'SHA-256 Generated' | 'Error';
  generatedHash?: string;
  generationDate?: string;
  errorMessage?: string;
}

export interface MonitoredFileBaseline {
  id: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  lastModifiedDate: string;
  originalHash: string;
  baselineSavedAt: string;
  currentHash?: string;
  lastVerified?: string;
  integrityStatus: FimIntegrityStatus;
}

export interface VerificationHistoryRecord {
  id: string;
  baselineId: string;
  fileName: string;
  fileType: string;
  fileSizeLabel: string;
  originalHash: string;
  currentHash: string;
  verificationDate: string;
  result: 'INTEGRITY VERIFIED' | 'FILE MODIFIED';
  explanation: string;
  recommendation: string;
}

export interface FimReportPayload {
  fileName: string;
  fileType: string;
  fileSizeLabel: string;
  originalHash: string;
  currentHash?: string;
  verificationDate: string;
  status: FimIntegrityStatus | 'FILE MODIFIED';
  explanation: string;
  recommendation: string;
}

export const MAX_FIM_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB per file

export const ALLOWED_FIM_EXTENSIONS = [
  'pdf',
  'doc',
  'docx',
  'txt',
  'jpg',
  'png',
  'zip',
  'csv',
  'xlsx',
  'exe',
] as const;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatTimestamp(date: Date = new Date()): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
}

export function getDisplayFileType(file: File): string {
  const ext = getFileExtension(file.name);
  if (ext) return `.${ext.toUpperCase()}`;
  return file.type || 'Unknown';
}

export function validateFimFile(file: File): string | null {
  const ext = getFileExtension(file.name);
  if (!ALLOWED_FIM_EXTENSIONS.includes(ext as (typeof ALLOWED_FIM_EXTENSIONS)[number])) {
    return `Unsupported file format "${ext ? `.${ext}` : 'unknown'}". Allowed formats: PDF, DOC, DOCX, TXT, JPG, PNG, ZIP, CSV, XLSX, EXE.`;
  }
  if (file.size > MAX_FIM_FILE_SIZE_BYTES) {
    return `"${file.name}" (${formatFileSize(file.size)}) exceeds the 20 MB per-file browser limit.`;
  }
  return null;
}

function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function computeFileSha256(file: File): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API (crypto.subtle) is not available in this browser context.');
  }
  const fileArrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', fileArrayBuffer);
  return bufferToHex(hashBuffer);
}

export async function computeTextSha256(text: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API (crypto.subtle) is not available in this browser context.');
  }
  const encoded = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  return bufferToHex(hashBuffer);
}
