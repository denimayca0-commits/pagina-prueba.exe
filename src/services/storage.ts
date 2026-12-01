import { INSTITUTION_CONFIG } from '../config/institutionConfig';
import { createSeedDatabase, CURRENT_SCHEMA_VERSION } from '../data/seedData';
import type { AcademicDatabase, SessionUser } from '../types/academic';

const DB_STORAGE_KEY = `${INSTITUTION_CONFIG.id}:academic_db_v${CURRENT_SCHEMA_VERSION}`;
const SESSION_STORAGE_KEY = `${INSTITUTION_CONFIG.id}:active_session_v1`;

/**
 * Capa de persistencia local (localStorage).
 * Separada explícitamente de `api.ts` para facilitar su reemplazo por
 * Supabase / PostgreSQL sin modificar los componentes de interfaz.
 */
export const localDatabaseStorage = {
  read(): AcademicDatabase {
    if (typeof window === 'undefined') {
      return createSeedDatabase();
    }
    try {
      const raw = window.localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        const seed = createSeedDatabase();
        this.write(seed);
        return seed;
      }
      const parsed = JSON.parse(raw) as Partial<AcademicDatabase>;
      if (
        !parsed ||
        parsed.schemaVersion !== CURRENT_SCHEMA_VERSION ||
        !Array.isArray(parsed.students) ||
        !Array.isArray(parsed.courses)
      ) {
        const seed = createSeedDatabase();
        this.write(seed);
        return seed;
      }
      return parsed as AcademicDatabase;
    } catch {
      const seed = createSeedDatabase();
      this.write(seed);
      return seed;
    }
  },

  write(db: AcademicDatabase): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Silencioso en caso de cuota excedida en modo privado
    }
  },

  reset(): AcademicDatabase {
    const seed = createSeedDatabase();
    this.write(seed);
    return seed;
  },
};

export const sessionStorageAdapter = {
  read(): SessionUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  },

  write(session: SessionUser | null): void {
    if (typeof window === 'undefined') return;
    try {
      if (!session) {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      } else {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      }
    } catch {
      // noop
    }
  },
};
