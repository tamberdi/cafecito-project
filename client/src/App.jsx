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
              <Route path="/" element={<Landing />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/partners/:id" element={<PartnerProfile />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/sessions" element={<SessionHistory />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </UserProvider>
  )
}

export default App