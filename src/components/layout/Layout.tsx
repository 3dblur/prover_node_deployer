import { type ReactNode } from 'react'
import { Twitter } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate()

  const handleHomeClick = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-bg-default relative overflow-hidden">
     

      {/* Header */}
      <header className="bg-bg-default border-b border-border-default relative z-10">
        <div className="w-full px-4 py-4 max-w-screen-xl mx-auto">
          <div className="flex items-center justify-between">
            {/* Logo / Title */}
            <div 
              className="flex items-center cursor-pointer hover:opacity-80 transition-opacity duration-200" 
              onClick={handleHomeClick}
            >
              <div className="font-oracle text-3xl font-bold text-text-primary">
                MasterProver
              </div>
            </div>

            {/* Right side buttons */}
            <div className="flex items-center space-x-4">
              {/* Launch Setup Pink Button */}
              <a
                href="https://succinctlabs.notion.site/Running-a-Succinct-Prover-Node-on-Sepolia-223e020fb42f801fba96ebc5b5cc7a89"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-succinct-pink text-white px-4 h-10 text-sm font-medium font-viafont transition-all duration-200 hover:bg-opacity-80 flex items-center"
              >
               Crashouts Guide
              </a>

              {/* X.com button */}
              <a
                href="https://x.com/3dblurss"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 w-10 flex items-center justify-center bg-black rounded hover:opacity-80 transition"
              >
                <Twitter className="w-5 h-5 text-white" />
              </a>

              {/* Succinct logo button */}
              <a
                href="https://x.com/SuccinctLabs"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 w-10 flex items-center justify-center bg-white border border-border-default rounded hover:opacity-80 transition"
              >
                <img src="https://testnet.succinct.xyz/images/succinct-icon-pink.svg" alt="Succinct" className="w-5 h-5 object-contain" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-0 bg-bg-default">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-bg-default border-t border-border-default mt-16">
        <div className="w-full px-4 py-8 max-w-screen-xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="font-viafont text-sm text-text-secondary">
                Built for the Succinct community
              </div>
              <div className="flex items-center space-x-2 text-text-secondary">
                <span>•</span>
                <a 
                  href="https://succinct.xyz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-viafont text-sm hover:text-succinct-pink transition-colors duration-200"
                >
                  Learn more about Succinct
                </a>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 font-viafont text-sm text-text-secondary">
              <span>Master Proving</span>
              <span>•</span>
              <a 
                href="https://x.com/3dblurss"
                target="_blank"
                rel="noopener noreferrer"
                className="text-succinct-pink hover:text-black transition-colors duration-200"
              >
                By @3dblur
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
