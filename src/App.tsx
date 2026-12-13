import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Route } from 'react-router-dom'

import './App.css'

import { APP_NAME, TOAST_AUTO_CLOSE_MS } from './constants/app'
import { ADMIN_PERMISSIONS } from './constants/domain'
import { ROUTES } from './constants/routes'
import { STORAGE_KEYS } from './constants/storage'
import Navbar from './components/Navbar'
import AnimatedRoutes from './components/AnimatedRoutes'
import VerifyBanner from './components/VerifyBanner'
import OfflineBanner from './components/OfflineBanner'
import RequireAuth from './components/RequireAuth'
import Landing from './Pages/Landing'
import Home from './Pages/Home'
import PostDetails from './Pages/PostDetails'
import CreatePost from './Pages/CreatePost'
import Auth from './Pages/Auth'
import TagPage from './Pages/TagPage'
import Profile from './Pages/Profile'
import Saved from './Pages/Saved'
import Dashboard from './Pages/Dashboard'
import Settings from './Pages/Settings'
import ForgotPassword from './Pages/ForgotPassword'
import ResetPassword from './Pages/ResetPassword'
import VerifyEmail from './Pages/VerifyEmail'
import GithubCallback from './Pages/GithubCallback'
import NotFound from './Pages/NotFound'
import RequireAdmin from './components/RequireAdmin'
import AdminLogin from './Pages/AdminLogin'
import AdminDashboard from './Pages/admin/AdminDashboard'
import AdminLayout, { Gate } from './components/admin/AdminLayout'
import AdminUsers from './Pages/admin/AdminUsers'
import AdminPosts from './Pages/admin/AdminPosts'
import AdminComments from './Pages/admin/AdminComments'
import AdminAdmins from './Pages/admin/AdminAdmins'
import AdminAudit from './Pages/admin/AdminAudit'
import AdminRoles from './Pages/admin/AdminRoles'

import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import PrivateRoute from './PrivateRoute'
import type { ThemeMode } from './types'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { checkUserToken } from './services/checkUserToken'
import { refreshMe } from './services/user'

function App() {
  const dispatch = useAppDispatch()
  const userId = useAppSelector((state) => state.auth.user?.result._id)

  useEffect(() => {
    if (userId && checkUserToken()) dispatch(refreshMe())
  }, [userId, dispatch])

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME)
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
    localStorage.setItem(STORAGE_KEYS.THEME, theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div className='min-h-screen flex flex-col text-slate-900 dark:text-zinc-100'>
      <Router>
        <a
          href='#main-content'
          className='sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg'
        >
          Skip to main content
        </a>
        <Navbar theme={theme} toggleTheme={toggleTheme} />
        <VerifyBanner />
        <main
          id='main-content'
          tabIndex={-1}
          className='flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 focus:outline-none'
        >
          <AnimatedRoutes>
            <Route path={ROUTES.LANDING} element={<Landing />} />
            <Route path={ROUTES.POSTS} element={<Home />} />
            <Route path={ROUTES.CREATE} element={<CreatePost />} />
            <Route path='/edit/:id' element={<CreatePost />} />
            <Route path='/post/:id' element={<PostDetails />} />
            <Route path='/tag/:tag' element={<TagPage />} />
            <Route path='/profile/:id' element={<Profile />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
            <Route path='/reset-password/:token' element={<ResetPassword />} />
            <Route path='/verify-email/:token' element={<VerifyEmail />} />
            <Route path={ROUTES.GITHUB_CALLBACK} element={<GithubCallback />} />
            <Route element={<RequireAuth />}>
              <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
              <Route path={ROUTES.SAVED} element={<Saved />} />
              <Route path={ROUTES.SETTINGS} element={<Settings />} />
            </Route>
            <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
            <Route element={<RequireAdmin />}>
              <Route element={<AdminLayout />}>
                <Route path={ROUTES.ADMIN} element={<AdminDashboard />} />
                <Route
                  path={ROUTES.ADMIN_USERS}
                  element={
                    <Gate permission={ADMIN_PERMISSIONS.USERS_VIEW}>
                      <AdminUsers />
                    </Gate>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_POSTS}
                  element={
                    <Gate permission={ADMIN_PERMISSIONS.POSTS_VIEW}>
                      <AdminPosts />
                    </Gate>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_COMMENTS}
                  element={
                    <Gate permission={ADMIN_PERMISSIONS.COMMENTS_MODERATE}>
                      <AdminComments />
                    </Gate>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_ADMINS}
                  element={
                    <Gate permission={ADMIN_PERMISSIONS.ADMINS_MANAGE}>
                      <AdminAdmins />
                    </Gate>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_ROLES}
                  element={
                    <Gate permission={ADMIN_PERMISSIONS.ROLES_MANAGE}>
                      <AdminRoles />
                    </Gate>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_AUDIT}
                  element={
                    <Gate permission={ADMIN_PERMISSIONS.LOGS_VIEW}>
                      <AdminAudit />
                    </Gate>
                  }
                />
              </Route>
            </Route>
            <Route path={ROUTES.AUTH} element={<PrivateRoute />}>
              <Route path={ROUTES.AUTH} element={<Auth />} />
            </Route>
            <Route path='*' element={<NotFound />} />
          </AnimatedRoutes>
        </main>
        <footer className='border-t border-slate-200/70 dark:border-zinc-800/70 bg-white/50 dark:bg-zinc-900/60 backdrop-blur-md'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400'>
            <div className='flex items-center gap-2 font-medium'>
              <span className='inline-block w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500' />
              <span>{APP_NAME}</span>
              <span className='text-slate-300 dark:text-zinc-700'>•</span>
              <span>Modern Publishing Platform</span>
            </div>
            <p>
              © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
            </p>
          </div>
        </footer>
      </Router>
      <OfflineBanner />
      <ToastContainer
        position='top-right'
        autoClose={TOAST_AUTO_CLOSE_MS}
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
