/**
 * Pool de PostgreSQL que sobrevive a un reinicio de la base de datos.
 *
 * `pg` emite `error` cuando el servidor corta una conexión. Sin quien lo escuche, Node
 * termina el proceso: la torre se caería justo cuando más se la necesita. Aquí el error se
 * registra, el pool descarta esa conexión y la siguiente consulta abre otra.
 */
import pg from 'pg';

export function crearPool(url: string, max: number, alPerder: (mensaje: string) => void): pg.Pool {
  const pool = new pg.Pool({ connectionString: url, max });
  const avisar = (e: Error) => alPerder(`Se perdió una conexión con PostgreSQL: ${e.message}`);
  pool.on('error', avisar); // conexiones en reposo
  // Conexiones en uso: el pool deja de escucharlas mientras están prestadas (transacciones).
  pool.on('connect', (cliente) => cliente.on('error', () => undefined));
  return pool;
}
