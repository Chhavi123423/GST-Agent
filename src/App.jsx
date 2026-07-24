import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import { AuthProvider } from './context/AuthContext';
import { VerificationProvider } from './context/VerificationContext';
import AppRoutes from './routes/AppRoutes';
import './App.css';

function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#3B82F6', // Blue-500 matching tailwind primary
          colorBgContainer: '#111827', // Gray-900 matching card theme background
          colorBgBase: '#0B1120', // Slate-950 background
          colorTextBase: '#F9FAFB', // Text gray-50
          colorBorder: 'rgba(255, 255, 255, 0.08)',
          borderRadius: 12,
          fontFamily: 'Outfit, sans-serif'
        },
      }}
    >
      <Router>
        <AuthProvider>
          <VerificationProvider>
            <AppRoutes />
          </VerificationProvider>
        </AuthProvider>
      </Router>
    </ConfigProvider>
  );
}

export default App;
