const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

// Disable hardware acceleration to prevent EGL/OpenGL ES backend initialization errors on Linux environments
app.disableHardwareAcceleration();

const { 
  getFincasWithStats, 
  createFinca, 
  updateFinca, 
  deleteFinca, 
  getAnimalsByProperty, 
  createAnimal, 
  deleteAnimal,
  addWeightRecord
} = require('./database');

if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    autoHideMenuBar: true,
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
};

app.whenReady().then(() => {
  ipcMain.handle('get-fincas', () => {
    try {
      return getFincasWithStats();
    } catch (error) {
      console.error('Error fetching fincas:', error);
      return [];
    }
  });

  ipcMain.handle('create-finca', (_, { name, location }) => {
    try {
      return createFinca(name, location);
    } catch (error) {
      console.error('Error creating finca:', error);
      throw error;
    }
  });

  ipcMain.handle('update-finca', (_, { id, name, location }) => {
    try {
      return updateFinca(id, name, location);
    } catch (error) {
      console.error('Error updating finca:', error);
      throw error;
    }
  });

  ipcMain.handle('delete-finca', (_, id) => {
    try {
      return deleteFinca(id);
    } catch (error) {
      console.error('Error deleting finca:', error);
      throw error;
    }
  });

  ipcMain.handle('get-animals', (_, propertyId) => {
    try {
      return getAnimalsByProperty(propertyId);
    } catch (error) {
      console.error('Error fetching animals:', error);
      return [];
    }
  });

  ipcMain.handle('create-animal', (_, { property_id, code, weight, born_date }) => {
    try {
      return createAnimal(property_id, code, weight, born_date);
    } catch (error) {
      console.error('Error creating animal:', error);
      throw error;
    }
  });

  ipcMain.handle('delete-animal', (_, id) => {
    try {
      return deleteAnimal(id);
    } catch (error) {
      console.error('Error deleting animal:', error);
      throw error;
    }
  });

  ipcMain.handle('add-weight', (_, { animal_id, weight, recorded_date }) => {
    try {
      return addWeightRecord(animal_id, weight, recorded_date);
    } catch (error) {
      console.error('Error adding weight record:', error);
      throw error;
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
