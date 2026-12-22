import React from 'react'
import { Navigate } from 'react-router-dom'
import { Navigate } from 'react-router-dom'

export default function AuthRoute({children}) {
  return (
    if(localStorage.getItem('userToken')) {
      return <Navigate to="/" replace />
     }
else{
  return children
}
  )
}
