import React from 'react'
import {BrowserRouter as Router, Route, Routes} from 'react-router-dom'
import Login from '../pages/Login'
import Signup from '../pages/Signup'
import Chat from '../pages/Chat'
import PrivateChat from '../pages/privateChat'

export default function Routers() {
  return (
   <Router>
        <Routes>
            <Route path='/' element={<Login />} />
            <Route path='/signup' element={<Signup />} />
            <Route path='/chat' element={<Chat />} />
            <Route path='/privateChat' element={<PrivateChat />} />

        </Routes>
   </Router>
  )
}
