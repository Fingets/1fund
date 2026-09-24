import { setImmediate } from "node:timers/promises";

// pglite-socket queues close handlers with setImmediate. Its stop() clears
// the handler set without awaiting those callbacks; closing WASM immediately
// can leave a callback accessing an already-destroyed database on Linux.
// End pg pools first, then drain the queued socket-close callbacks before
// destroying WASM. getStats().activeConnections is unsuitable here: handlers
// detached after a PostgreSQL Terminate message stay registered until stop().
export async function closeDatabase(server, db) {
  await server.stop();
  await setImmediate();
  await setImmediate();
  // Serialize behind any rollback scheduled by a disconnected client.
  await db.query("select 1");
  await db.close();
}
