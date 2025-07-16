import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { LandingPage } from './pages/LandingPage'
import { LocalSetupPage } from './pages/LocalSetupPage'
import { CloudSetupPage } from './pages/CloudSetupPage'
import { OneClickSetup } from './pages/OneClickSetup'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/local-setup" element={<LocalSetupPage />} />
          <Route path="/cloud-setup" element={<CloudSetupPage />} />
          <Route path="/one-click-setup" element={<OneClickSetup />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
