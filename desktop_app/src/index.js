const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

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
  addWeightRecord,
  transferAnimal,
  addMedicalRecord,
  backupDatabase,
  exportCSVData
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

  ipcMain.handle('create-animal', (_, { property_id, code, weight, born_date, breed, gender, category, status, origin }) => {
    try {
      return createAnimal(property_id, code, weight, born_date, breed, gender, category, status, origin);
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

  ipcMain.handle('transfer-animal', (_, { animal_id, new_property_id }) => {
    try {
      return transferAnimal(animal_id, new_property_id);
    } catch (error) {
      console.error('Error transferring animal:', error);
      throw error;
    }
  });

  ipcMain.handle('add-medical-record', (_, { animal_id, event_type, description, date, next_due_date }) => {
    try {
      return addMedicalRecord(animal_id, event_type, description, date, next_due_date);
    } catch (error) {
      console.error('Error adding medical record:', error);
      throw error;
    }
  });

  ipcMain.handle('backup-database', async () => {
    try {
      const mainWindow = BrowserWindow.getFocusedWindow();
      const { filePath } = await dialog.showSaveDialog(mainWindow, {
        title: 'Guardar Copia de Seguridad',
        defaultPath: 'ganaderia_backup.db',
        filters: [{ name: 'Database Files', extensions: ['db'] }]
      });
      if (filePath) {
        return backupDatabase(filePath);
      }
      return { success: false };
    } catch (error) {
      console.error('Error backing up database:', error);
      throw error;
    }
  });

  ipcMain.handle('export-csv', async (_, propertyId) => {
    try {
      const mainWindow = BrowserWindow.getFocusedWindow();
      const { filePath } = await dialog.showSaveDialog(mainWindow, {
        title: 'Exportar Datos a CSV',
        defaultPath: 'ganado_reporte.csv',
        filters: [{ name: 'CSV Files', extensions: ['csv'] }]
      });
      if (filePath) {
        const csvContent = exportCSVData(propertyId);
        fs.writeFileSync(filePath, csvContent, 'utf8');
        return { success: true, filePath };
      }
      return { success: false };
    } catch (error) {
      console.error('Error exporting CSV:', error);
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
