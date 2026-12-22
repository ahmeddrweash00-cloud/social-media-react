import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import Layout from './Layout/Loyout.tsx'
import Home from './Home/Home.tsx'
import About from './About/About.tsx'
import Register from './Register/Register.tsx'
import Login from './login/Login.tsx'
import Profile from './Profile/profile.tsx'
import { ToastContainer } from 'react-toastify'
import UserContextProvider from './Context/UserContext.tsx'
import ProtectedRoute from './ProtectedRoute/ProtectedRoute.tsx'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import PostDetails from './PostDetails/PostDetails.tsx'
import ChangePassword from './ChangePassword/ChangePassword.tsx'
import Users from './Users/Users.tsx'
import UserProfile from './Users/UserProfile.tsx'
import Notifications from './Notifications/Notifications.tsx'


const query = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 300_000,
      retry: 0,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: 0 },
  },
})

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/posts/feed" replace /> },
      { path: 'posts/:filter', element: <ProtectedRoute><Home /></ProtectedRoute> },
      { path:'changepassword' , element: <ProtectedRoute><ChangePassword /></ProtectedRoute> },
      { path: 'profile', element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: 'users', element: <ProtectedRoute><Users /></ProtectedRoute> },
      { path: 'users/:id', element: <ProtectedRoute><UserProfile /></ProtectedRoute> },
      { path: 'notifications', element: <ProtectedRoute><Notifications /></ProtectedRoute> },
      { path: 'postdetails/:id', element: <ProtectedRoute><PostDetails /></ProtectedRoute> },
      { path: 'about', element: <ProtectedRoute><About /></ProtectedRoute> },
      { path: 'register', element: <Register /> },
      { path: 'login', element: <Login /> }
    ],
  },
])

export default function App() {
  return (
    <>
   <QueryClientProvider client={query}>
     <UserContextProvider>
      <RouterProvider router={router} />
      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
      />
    </UserContextProvider> 
   </QueryClientProvider>
    </>
  )
}