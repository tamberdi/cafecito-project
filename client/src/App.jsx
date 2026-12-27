import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import Nav from './components/Nav'
import DemoUserSwitcher from './components/DemoUserSwitcher'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import Browse from './pages/Browse'
import PartnerProfile from './pages/PartnerProfile'
import Dashboard from './pages/Dashboard'
import SessionHistory from './pages/SessionHistory'
import Profile from './pages/Profile'

// Each page with the title that shows in its browser tab
const PAGES = [
  { path: "/", title: "Cafecito | Language exchange with a friend", page: <Landing /> },
  { path: "/browse", title: "Browse partners | Cafecito", page: <Browse /> },
  { path: "/partners/:id", title: "Partner profile | Cafecito", page: <PartnerProfile /> },
  { path: "/dashboard", title: "My partnerships | Cafecito", page: <Dashboard /> },
  { path: "/sessions", title: "Session history | Cafecito", page: <SessionHistory /> },
  { path: "/profile", title: "My profile | Cafecito", page: <Profile /> },
];

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        {/* At least as tall as the screen, so the footer stays at the bottom of short pages */}
        <div className="min-h-screen flex flex-col pb-10 sm:pb-0">
          <DemoUserSwitcher />
          <Nav />
          <main className="flex-1">
            <Routes>
              {PAGES.map(({ path, title, page }) => (
                <Route key={path} path={path} element={<><title>{title}</title>{page}</>} />
              ))}
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </UserProvider>
  )
}

export default App
