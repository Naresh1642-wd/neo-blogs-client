import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import './App.css'

import Navbar from './components/Navbar'
import Landing from './Pages/Landing'
import Home from './Pages/Home'
import PostDetails from './Pages/PostDetails'
import CreatePost from './Pages/CreatePost'
import Auth from './Pages/Auth'

import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import PrivateRoute from './PrivateRoute'
import type { ThemeMode } from './types'

function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('neo_blogs_theme')
    if (saved === 'dark' || saved === 'light') return saved
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark'
    }
    return 'light'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('neo_blogs_theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div className='min-h-screen flex flex-col text-slate-900 dark:text-zinc-100'>
      <Router>
        <Navbar theme={theme} toggleTheme={toggleTheme} />
        <main className='flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
          <Routes>
            <Route path='/' element={<Landing />} />
            <Route path='/posts' element={<Home />} />
            <Route path='/create' element={<CreatePost />} />
            <Route path='/edit/:id' element={<CreatePost />} />
            <Route path='/post/:id' element={<PostDetails />} />
            <Route path='/auth' element={<PrivateRoute />}>
              <Route path='/auth' element={<Auth />} />
            </Route>
          </Routes>
        </main>
        <footer className='border-t border-slate-200/70 dark:border-zinc-800/70 bg-white/50 dark:bg-zinc-900/60 backdrop-blur-md'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400'>
            <div className='flex items-center gap-2 font-medium'>
              <span className='inline-block w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500' />
              <span>Neo Blogs</span>
              <span className='text-slate-300 dark:text-zinc-700'>•</span>
              <span>Modern Publishing Platform</span>
            </div>
            <p>© {new Date().getFullYear()} Neo Blogs. All rights reserved.</p>
          </div>
        </footer>
      </Router>
      <ToastContainer
        position='top-right'
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />
    </div>
  )
}

export default App
