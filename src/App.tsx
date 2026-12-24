import React from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { CloudWiseProvider, useCloudWise } from './context/CloudWiseContext';
import { About } from './pages/About';
import { AutoScalingSimulator } from './pages/AutoScalingSimulator';
import { CloudAdvisor } from './pages/CloudAdvisor';
import { CloudConcepts } from './pages/CloudConcepts';
import { CostCalculator } from './pages/CostCalculator';
import { Dashboard } from './pages/Dashboard';
import { SavedReports } from './pages/SavedReports';

const PageRouter: React.FC = () => {
  const { activeSection } = useCloudWise();

  switch (activeSection) {
    case 'advisor':
      return <CloudAdvisor />;
    case 'calculator':
      return <CostCalculator />;
    case 'autoscaling':
      return <AutoScalingSimulator />;
    case 'concepts':
      return <CloudConcepts />;
    case 'reports':
      return <SavedReports />;
    case 'about':
      return <About />;
    case 'dashboard':
    default:
      return <Dashboard />;
  }
};

export function App() {
  return (
    <CloudWiseProvider>
      <AppLayout>
        <PageRouter />
      </AppLayout>
    </CloudWiseProvider>
  );
}

export default App;
