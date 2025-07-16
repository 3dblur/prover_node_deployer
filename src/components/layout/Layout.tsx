import { type ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()

  // const isHomePage = location.pathname === '/'
  const isProverPage = location.pathname === '/one-click-setup'
  const showNavigation = isProverPage

  const handleHomeClick = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-bg-default">
      {/* Header with conditional navigation */}
      <header className="bg-bg-default border-b border-border-default">
        <div className="w-full px-4 py-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div 
              className="flex items-center cursor-pointer hover:opacity-80 transition-opacity duration-200" 
              onClick={handleHomeClick}
            >
              <div className="font-oracle text-3xl font-bold text-text-primary">Succinct</div>
            </div>

            {/* Navigation - only show on prover page */}
            {showNavigation && (
              <div className="flex items-center space-x-4">
                {/* Stake Link */}
                <a 
                  href="/" 
                  className="group flex cursor-pointer select-none items-center gap-2"
                  onClick={(e) => { e.preventDefault(); navigate('/'); }}
                >
                  <div className="h-3 w-3 rounded-full border-2 border-text-subtle bg-text-primary transition-colors duration-200"></div>
                  <span className="font-viafont text-sm text-text-primary group-hover:text-text-primary/80 transition-colors duration-200">
                    Stake
                  </span>
                </a>

                {/* Prover Link */}
                <a 
                  href="/one-click-setup" 
                  className="group flex cursor-pointer select-none items-center gap-2"
                  onClick={(e) => { e.preventDefault(); navigate('/one-click-setup'); }}
                >
                  <div className={`h-3 w-3 rounded-full border-2 border-text-subtle transition-colors duration-200 ${
                    isProverPage 
                      ? 'bg-text-primary' 
                      : 'bg-transparent group-hover:bg-neutral-300'
                  }`}></div>
                  <span className="font-viafont text-sm text-text-primary group-hover:text-text-primary/80 transition-colors duration-200">
                    Prover
                  </span>
                </a>

                {/* Wallet Button */}
                <button className="group relative inline-flex h-10 w-36 items-center justify-center overflow-hidden rounded-none bg-succinct-pink px-4 text-sm text-white transition-colors duration-200 hover:bg-opacity-80">
                  <span className="absolute transform opacity-100 transition-all duration-300 ease-in-out group-hover:-translate-y-full group-hover:opacity-0">
                    0xd8cd...2f55
                  </span>
                  <span className="absolute transform translate-y-full opacity-0 transition-all duration-300 ease-in-out group-hover:translate-y-0 group-hover:opacity-100">
                    Sign Out
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="bg-bg-default">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-bg-default border-t border-border-default mt-16">
        <div className="w-full px-4 py-8" style={{ maxWidth: '1400px', margin: '0 auto' }}>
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
              <span>Precision Tech Interface</span>
              <span>•</span>
              <span>Zero Risk Learning</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
} 