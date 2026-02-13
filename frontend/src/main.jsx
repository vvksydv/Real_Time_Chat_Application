// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )
import 'remixicon/fonts/remixicon.css'
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

console.log("Mounting React App..."); // Debugging Log

const root = document.getElementById('root');

if (!root) {
  console.error("❌ Root element not found!");
} else {
  console.log("✅ Root element found!");

  createRoot(root).render(
   
      <App />
   
  );
}
