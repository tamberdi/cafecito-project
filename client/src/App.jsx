import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import Nav from './components/Nav'
import DemoUserSwitcher from './components/DemoUserSwitcher'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import Street from './pages/Street'
import Door from './pages/Door'
import Shutters from './pages/Shutters'
import Signpost from './pages/Signpost'
import Dashboard from './pages/Dashboard'
import SessionHistory from './pages/SessionHistory'
import Profile from './pages/Profile'

// Each page with the title that shows in its browser tab.
// The door and the shutters set their own title, because the door's has the neighbor's name in it.
const PAGES = [
  { path: "/", title: "Cafecito | Language exchange with a friend", page: <Landing /> },
  { path: "/browse", title: "The street | Cafecito", page: <Street /> },
    { path: "/signpost", title: "The signpost | Cafecito", page: <Signpost /> },
  { path: "/partners/:id", page: <Door /> },
  { path: "/partners/:id/shutters", page: <Shutters /> },
  { path: "/dashboard", title: "My partnerships | Cafecito", page: <Dashboard /> },
  { path: "/sessions", title: "Session history | Cafecito", page: <SessionHistory /> },
  { path: "/profile", title: "My profile | Cafecito", page: <Profile /> },
];

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        {/* At least as tall as the screen, and the footer fills any space left at the bottom */}
        <div className="min-h-screen flex flex-col text-night pb-16 sm:pb-0">
          <DemoUserSwitcher />
          {/* "relative" lets the menu hang over the top corner of every page */}
          <div className="relative">
            <Nav />
            <main>
              <Routes>
                {PAGES.map(({ path, title, page }) => (
                  <Route key={path} path={path} element={<>{title && <title>{title}</title>}{page}</>} />
                ))}
              </Routes>
            </main>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </UserProvider>
  )
}

export default App
