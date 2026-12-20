import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import Nav from './components/Nav'
import DemoUserSwitcher from './components/DemoUserSwitcher'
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
        <p className="bg-amber-50 text-amber-900 text-xs text-center py-1 px-2">
          Demo with sample users. Sign-up opens once login is added.
        </p>
        <DemoUserSwitcher />
        <Nav />
        <div className="pb-16 sm:pb-0">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/partners/:id" element={<PartnerProfile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/sessions" element={<SessionHistory />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
      </BrowserRouter>
    </UserProvider>
  )
}

export default App