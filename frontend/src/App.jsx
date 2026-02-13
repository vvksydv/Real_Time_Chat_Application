import React from 'react'
import AppRoutes from './routes/AppRoutes'
import { UserProvider } from './context/user.context'
import { BrowserRouter } from 'react-router-dom';
const App = () => {
  return (
   
   <UserProvider><AppRoutes/></UserProvider> 
   
  )
}

export default App
