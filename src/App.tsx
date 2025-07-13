import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { LandingPage } from './pages/LandingPage'
import { SimulatorWizard } from './pages/SimulatorWizard'
import { OneClickSetup } from './pages/OneClickSetup'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/simulator/*" element={<SimulatorWizard />} />
          <Route path="/one-click-setup" element={<OneClickSetup />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
