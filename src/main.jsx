import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import '@fontsource-variable/archivo/wdth.css';
import './index.css';
import './styles/app.css';
import './styles/legacy.css';
import './app/theme';
import Router from './Router.jsx';
import { AuthProvider } from './context/AuthContext';
import { EditionProvider } from './context/EditionContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <EditionProvider>
          <Router />
          <Toaster position="top-center" offset={18} mobileOffset={18} duration={2200} />
        </EditionProvider>
      </AuthProvider>
    </MotionConfig>
  </StrictMode>,
);
