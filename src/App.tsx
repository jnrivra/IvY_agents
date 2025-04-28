import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { MainNavigation } from './components/MainNavigation';
import { dbService } from './services/db';
import { SystemData } from './types/data';
import './App.css';

function App() {
  const [systemData, setSystemData] = useState<SystemData | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const data = await dbService.getSystemData();
      if (data) {
        setSystemData(data);
      }
    };
    loadData();
  }, []);

  const handleDataLoaded = async () => {
    const data = await dbService.getSystemData();
    if (data) {
      setSystemData(data);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Rabbit Data - Sistema de Monitoreo</h1>
      </header>
      <main>
        {!systemData ? (
          <FileUpload onDataLoaded={handleDataLoaded} />
        ) : (
          <MainNavigation data={systemData} />
        )}
      </main>
    </div>
  );
}

export default App;
