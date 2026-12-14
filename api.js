import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const STATUSES = ['In Stock', 'Low Stock', 'Out of Stock'];

// Browser validation complements, but does not replace, database constraints.
export function validateItem(input) {
  const name = String(input.name ?? '').trim();
  const category = String(input.category ?? '').trim();
  const rawQuantity = String(input.quantity ?? '').trim();
  const quantity = Number(rawQuantity);
  const status = input.status;
  if (!name) throw new Error('Item name is required.');
  if (!category) throw new Error('Category is required.');
  if (!/^\d+$/.test(rawQuantity) || !Number.isInteger(quantity) || quantity > 2147483647) {
    throw new Error('Quantity must be a whole number from 0 to 2,147,483,647.');
  }
  if (!STATUSES.includes(status)) throw new Error('Select a valid stock status.');
  return { name, category, quantity, status };
}

// A small inventory can be filtered in the browser, without extra API requests.
export function filterItems(items, search, status) {
  const term = search.trim().toLowerCase();
  return items.filter(item => item.name.toLowerCase().includes(term) && (!status || item.status === status));
}

const endpoint = `${SUPABASE_URL}/rest/v1/inventory_items`;

async function request(method, params = {}, data) {
  const url = new URL(endpoint);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const headers = { apikey: SUPABASE_KEY, Accept: 'application/json' };
  if (method !== 'GET') headers.Prefer = 'return=representation';
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(url, {
      method, headers, body: data === undefined ? undefined : JSON.stringify(data),
      signal: AbortSignal.timeout(15000)
    });
  } catch {
    throw new Error('Could not reach the database. Check your connection and try again.');
  }
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.message || `Database request failed (${response.status}).`);
  }
  if (!Array.isArray(result)) throw new Error('Unexpected database response.');
  return result;
}

// Load all items in small batches, avoiding the usual API row limit.
export async function readItems() {
  const items = [];
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const batch = await request('GET', { select: 'id,name,category,quantity,status', order: 'id.asc', limit, offset });
    items.push(...batch);
    if (batch.length < limit) return items;
  }
}

export async function createItem(input) {
  return requireRow(await request('POST', {}, validateItem(input)));
}

export async function updateItem(id, input) {
  return requireRow(await request('PATCH', { id: `eq.${validId(id)}` }, validateItem(input)));
}

export async function deleteItem(id) {
  return requireRow(await request('DELETE', { id: `eq.${validId(id)}` }));
}

function validId(id) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Invalid item ID.');
  return id;
}

function requireRow(rows) {
  if (rows.length !== 1) throw new Error('Item could not be saved or found. Refresh the list and try again.');
  return rows[0];
}
