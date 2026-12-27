// Preload script with contextBridge
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  appVersion: '1.0.0',
  getFincas: () => ipcRenderer.invoke('get-fincas'),
  createFinca: (data) => ipcRenderer.invoke('create-finca', data),
  updateFinca: (data) => ipcRenderer.invoke('update-finca', data),
  deleteFinca: (id) => ipcRenderer.invoke('delete-finca', id),
  getAnimals: (propertyId) => ipcRenderer.invoke('get-animals', propertyId),
  createAnimal: (data) => ipcRenderer.invoke('create-animal', data),
  deleteAnimal: (id) => ipcRenderer.invoke('delete-animal', id),
  addWeightRecord: (data) => ipcRenderer.invoke('add-weight', data),
  transferAnimal: (data) => ipcRenderer.invoke('transfer-animal', data),
  addMedicalRecord: (data) => ipcRenderer.invoke('add-medical-record', data),
  backupDatabase: () => ipcRenderer.invoke('backup-database'),
  exportCSV: (propertyId) => ipcRenderer.invoke('export-csv', propertyId)
});
