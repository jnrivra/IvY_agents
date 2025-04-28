import React, { useState } from 'react';
import { Tabs } from './Tabs';
import { DataTable } from './DataTable';
import { TargetsConfig } from './TargetsConfig';
import { SystemData } from '../types/data';

interface MainNavigationProps {
  data: SystemData;
}

export const MainNavigation: React.FC<MainNavigationProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<string>('Raw Data');

  const renderContent = () => {
    switch (activeTab) {
      case 'Raw Data':
        return <DataTable data={data} />;
      case 'Targets':
        return <TargetsConfig />;
      default:
        return null;
    }
  };

  return (
    <div className="main-navigation">
      <div className="main-tabs">
        <Tabs
          tabs={['Raw Data', 'Targets']}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
      <div className="content">
        {renderContent()}
      </div>
    </div>
  );
}; 