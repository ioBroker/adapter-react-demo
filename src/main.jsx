import React from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import './index.css';

window.adapterName = 'adapter-react-demo';

createRoot(document.getElementById('root')).render(<App />);
