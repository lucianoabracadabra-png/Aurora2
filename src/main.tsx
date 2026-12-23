import {AppErrorBoundary} from './components/ui/AppErrorBoundary';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {AccountOnboardingModal} from './components/AccountOnboardingModal';
import './index.css';
import './utils/pwaInstall';

const secureAccountRoute=window.location.pathname.replace(/\/+$/,'')==='/conta-segura';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>{secureAccountRoute?<div className="min-h-screen bg-[#02000c]"><AccountOnboardingModal open onClose={()=>window.location.assign('/')} characters={[]}/></div>:<App />}</AppErrorBoundary>
  </StrictMode>,
);
