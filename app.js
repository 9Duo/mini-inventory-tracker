import { readItems, createItem, updateItem, deleteItem, filterItems } from './api.js';

const $ = id => document.getElementById(id);
const form = $('item-form');
let items = [];
let editingId = null;
let busy = false;
let loaded = false;
let loadFailed = false;

function message(text, error = false) {
  const notice = $('notice');
  notice.textContent = text;
  notice.classList.toggle('error', error);
  notice.hidden = !text;
}

function formError(text) {
  $('form-error').textContent = text;
  $('form-error').hidden = !text;
}

function setBusy(value) {
  busy = value;
  for (const element of form.elements) element.disabled = value;
  $('add').disabled = value;
  $('refresh').disabled = value;
  for (const button of $('rows').querySelectorAll('button')) button.disabled = value || loadFailed;
}

function cell(row, text) {
  const td = document.createElement('td');
  td.textContent = text; // Treat database values as text, not executable HTML.
  row.append(td);
  return td;
}

function action(text, css, callback) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.className = css;
  button.disabled = busy || loadFailed;
  button.addEventListener('click', callback);
  return button;
}

function render() {
  const rows = $('rows');
  rows.replaceChildren();
  const visible = filterItems(items, $('search').value, $('filter').value);
  $('count').textContent = !loaded ? (loadFailed ? 'Inventory unavailable. Select Refresh to retry.' : 'Loading inventory…')
    : `Showing ${visible.length} of ${items.length} items${loadFailed ? ' · last loaded data' : ''}`;
  if (!visible.length) {
    const row = rows.insertRow();
    const td = cell(row, !loaded ? (loadFailed ? 'Unable to load inventory.' : 'Loading…') : 'No inventory items found.');
    td.colSpan = 5;
    return;
  }
  for (const item of visible) {
    const row = rows.insertRow();
    cell(row, item.name);
    cell(row, item.category);
    cell(row, item.quantity);
    const statusCell = cell(row, '');
    const badge = document.createElement('span');
    badge.textContent = item.status;
    badge.className = 'status ' + item.status.toLowerCase().replaceAll(' ', '-');
    statusCell.append(badge);
    const controls = cell(row, '');
    const group = document.createElement('div');
    group.className = 'row-actions';
    group.append(action('Edit', 'secondary', () => openEditor(item)), action('Delete', 'danger', () => remove(item)));
    controls.append(group);
  }
}

async function load() {
  try {
    items = await readItems();
    loaded = true;
    loadFailed = false;
    return true;
  } catch (error) {
    loadFailed = true;
    message(error.message, true);
    return false;
  } finally {
    render();
  }
}

async function refresh() {
  if (busy) return;
  setBusy(true);
  message('');
  try { await load(); } finally { setBusy(false); }
}

function openEditor(item = null) {
  if (busy) return;
  editingId = item?.id ?? null;
  form.reset();
  formError('');
  $('editor-title').textContent = item ? 'Edit item' : 'Add item';
  $('save').textContent = item ? 'Save changes' : 'Add item';
  if (item) {
    for (const field of ['name', 'category', 'quantity', 'status']) $(field).value = item[field];
  }
  $('editor').hidden = false;
  $('name').focus();
}

function closeEditor() {
  editingId = null;
  form.reset();
  formError('');
  $('editor').hidden = true;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  const input = Object.fromEntries(new FormData(form));
  const updating = editingId !== null;
  setBusy(true);
  formError('');
  message('');
  try {
    if (updating) await updateItem(editingId, input);
    else await createItem(input);
    closeEditor();
    message(updating ? 'Item updated.' : 'Item added.');
    // Clear filters after a save so the changed item is easy to find.
    $('search').value = '';
    $('filter').value = '';
    if (!(await load())) message('Item saved, but the list could not be refreshed. Select Refresh.', true);
  } catch (error) {
    formError(error.message);
  } finally {
    setBusy(false);
  }
});

async function remove(item) {
  if (busy || !window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
  setBusy(true);
  message('');
  try {
    await deleteItem(item.id);
    if (editingId === item.id) closeEditor();
    message('Item deleted.');
    if (!(await load())) message('Item deleted, but the list could not be refreshed. Select Refresh.', true);
  } catch (error) {
    message(error.message, true);
  } finally {
    setBusy(false);
  }
}

$('add').addEventListener('click', () => openEditor());
$('cancel').addEventListener('click', closeEditor);
$('refresh').addEventListener('click', refresh);
$('search').addEventListener('input', render);
$('filter').addEventListener('change', render);
refresh();
