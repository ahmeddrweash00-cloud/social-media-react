import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Footer from '../Footer/Footer.tsx'
import Navbar from '../Navbar/Navbar.tsx'

export default function Layout() {
  const { pathname } = useLocation()
  const pageTitle = getPageTitle(pathname)

  useEffect(() => {
    document.title = `${pageTitle} | Orbit`
  }, [pageTitle])

  return (
    <div className="flex min-h-screen flex-col bg-[var(--rp-bg)] text-[var(--rp-text)]">
      <Navbar />
      <main className="w-full flex-1 bg-[var(--rp-bg)]">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function getPageTitle(pathname: string) {
  const [section, page] = pathname.split('/').filter(Boolean)

  if (!section) return 'Home'
  if (section === 'posts') {
    const titles: Record<string, string> = {
      feed: 'Feed',
      mine: 'My Posts',
      community: 'Community',
      saved: 'Saved Posts',
    }
    return titles[page] ?? 'Posts'
  }
  if (section === 'profile') return 'Profile'
  if (section === 'users') return page ? 'User Profile' : 'People'
  if (section === 'notifications') return 'Notifications'
  if (section === 'postdetails') return 'Post Details'
  if (section === 'changepassword') return 'Change Password'
  if (section === 'login') return 'Log In'
  if (section === 'register') return 'Sign Up'
  return section.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}
