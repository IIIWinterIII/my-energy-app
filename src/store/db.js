// Простое key-value хранилище поверх IndexedDB.
// IndexedDB переживает закрытие приложения/браузера и вмещает фото,
// а localStorage (≈5 МБ) используется только как запасной вариант.

const DB_NAME = "energy-collection";
const STORE = "kv";
const LS_PREFIX = "energy-collection:";

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB недоступен"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

function tx(mode, run) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE, mode);
        const result = run(transaction.objectStore(STORE));
        transaction.oncomplete = () => resolve(result?.result);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      }),
  );
}

export async function dbGet(key) {
  try {
    return await tx("readonly", (store) => store.get(key));
  } catch {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? JSON.parse(raw) : undefined;
  }
}

export async function dbSet(key, value) {
  try {
    await tx("readwrite", (store) => store.put(value, key));
  } catch {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  }
}

// Просим браузер не удалять данные при нехватке места.
export async function requestPersistentStorage() {
  try {
    if (!navigator.storage?.persist) return null;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

export async function getStorageInfo() {
  try {
    const [persisted, estimate] = await Promise.all([
      navigator.storage?.persisted?.() ?? null,
      navigator.storage?.estimate?.() ?? null,
    ]);
    return { persisted, usage: estimate?.usage ?? null };
  } catch {
    return { persisted: null, usage: null };
  }
}
