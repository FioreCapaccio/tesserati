'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const call = async (channel, payload) => {
  const res = await ipcRenderer.invoke(channel, payload);
  if (!res.ok) throw new Error(res.error);
  return res.data;
};

contextBridge.exposeInMainWorld('api', {
  getState: () => call('state:get'),
  saveMailSecret: (pw) => call('mail:save-secret', pw),
  mailDue: () => call('mail:due'),
  mailTest: () => call('mail:test'),
  mailSend: (emails) => call('mail:send', { emails }),
  mailMarkSent: (emails) => call('mail:mark-sent', { emails }),
  createPerson: (data, force) => call('person:create', { data, force }),
  editPerson: (personId, key, data) => call('person:edit', { personId, key, data }),
  deletePerson: (id) => call('person:delete', id),
  restorePerson: (id) => call('person:restore', id),
  purgeTrash: (id) => call('person:purge', id),
  resetOverrides: (id) => call('person:reset-overrides', id),
  bankOpen: (opts) => call('bank:open', opts || {}),
  bankView: (opts) => call('bank:view', opts || {}),
  bankClear: () => call('bank:clear'),
  bankConfirm: (items) => call('bank:confirm', { items }),
  bankIgnore: (items) => call('bank:ignore', { items }),
  dashboardData: () => call('dashboard:data'),
  corsiData: (season) => call('corsi:data', { season }),
  corsiSet: (entries, status) => call('corsi:set', { entries, status }),
  quit: () => call('app:quit'),
  setTheme: (t) => call('theme:set', t),
  saveSettings: (s) => call('settings:save', s),
  importCsv: (opts) => call('import:run', opts || {}),
  updateMemberships: (keys, patch) => call('membership:update', { keys, patch }),
  updatePerson: (id, patch) => call('person:update', { id, patch }),
  pickLogo: () => call('logo:pick'),
  setCsv: (kind) => call('csv:set', { kind }),
  changeArchive: (reset) => call('archive:change', { reset: !!reset }),
  exportBackup: () => call('backup:export'),
  inspectBackup: () => call('backup:inspect'),
  applyBackup: (path) => call('backup:apply', { path }),
  showDataFile: () => call('shell:showData'),
  print: (payload) => call('print:run', payload),
  printCommit: (payload) => call('print:commit', payload),
});
