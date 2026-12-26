/** Almacén en memoria con las mismas reglas de escritura condicional que Netlify Blobs. */
const stores = new Map();

export function getStore({ name }) {
  if (!stores.has(name)) stores.set(name, new Map());
  const data = stores.get(name);
  return {
    async get(key) {
      return data.has(key) ? JSON.parse(data.get(key).raw) : null;
    },
    async getWithMetadata(key) {
      return data.has(key) ? { data: JSON.parse(data.get(key).raw), etag: data.get(key).etag, metadata: {} } : null;
    },
    async setJSON(key, value, options = {}) {
      const now = data.get(key);
      if (options.onlyIfNew && now) return { modified: false };
      if (options.onlyIfMatch && now?.etag !== options.onlyIfMatch) return { modified: false };
      data.set(key, { raw: JSON.stringify(value), etag: `"${Math.random()}"` });
      return { modified: true };
    },
    async delete(key) {
      data.delete(key);
    },
  };
}
