import { type ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ExpertModeToggle } from './ExpertModeToggle'
import { Breadcrumbs } from './Breadcrumbs'
import { useGamificationStore } from '../../store/gamificationStore'
import { Star, Trophy } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { totalXP, getCurrentLevel, getXPProgress } = useGamificationStore()
  
  const currentLevel = getCurrentLevel()
  const xpProgress = getXPProgress()
  const isHomePage = location.pathname === '/'

  const handleHomeClick = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header - Clean Succinct Style */}
      <header className="bg-white border-b border-light-gray sticky top-0 z-40">
        <div className="max-w-container mx-auto px-gutter">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Brand - Succinct Typography */}
            <div 
              className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity" 
              onClick={handleHomeClick}
            >
              <div className="font-oracle text-heading-sub text-black font-semibold">ProverSim</div>
              <div className="hidden sm:block font-viafont text-caption text-dark-gray">
                Succinct Prover Setup Simulator
              </div>
            </div>

            {/* Level Progress - Clean Design */}
            {!isHomePage && (
              <div className="hidden md:flex items-center space-x-4">
                <div className="flex items-center space-x-3 bg-white border border-light-gray px-md py-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{currentLevel.icon}</span>
                    <div className="text-caption">
                      <div className="font-viafont font-medium text-black">{currentLevel.title}</div>
                      <div className="font-viafont text-dark-gray">Level {currentLevel.level}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-light-gray h-2">
                      <div 
                        className="bg-primary-pink h-2 transition-all duration-300"
                        style={{ width: `${xpProgress.percentage}%` }}
                      />
                    </div>
                    <div className="font-viafont text-caption text-dark-gray whitespace-nowrap">
                      {xpProgress.current}/{xpProgress.required} XP
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-1 text-warning-yellow">
                    <Star className="w-4 h-4" />
                    <span className="font-viafont text-caption font-medium">{totalXP.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Right side actions */}
            <div className="flex items-center space-x-4">
              {/* Expert Mode Toggle */}
              <ExpertModeToggle />
              
              {/* Mobile level display */}
              {!isHomePage && (
                <div className="md:hidden flex items-center space-x-2 bg-white border border-light-gray px-sm py-1">
                  <span className="text-sm">{currentLevel.icon}</span>
                  <div className="text-caption">
                    <div className="font-viafont font-medium text-black">L{currentLevel.level}</div>
                  </div>
                  <div className="flex items-center space-x-1 text-warning-yellow">
                    <Star className="w-3 h-3" />
                    <span className="font-viafont text-caption">{totalXP}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumbs Section - Clean White */}
      {!isHomePage && (
        <div className="bg-white border-b border-light-gray">
          <div className="max-w-container mx-auto px-gutter py-sm">
            <Breadcrumbs />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="bg-white">
        {children}
      </main>

      {/* Footer - Clean Succinct Style */}
      <footer className="bg-white border-t border-light-gray mt-xxl">
        <div className="max-w-container mx-auto px-gutter py-lg">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="font-viafont text-body text-dark-gray">
                Built for the Succinct community
              </div>
              <div className="flex items-center space-x-2 text-dark-gray">
                <span>•</span>
                <a 
                  href="https://succinct.xyz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-viafont text-body hover:text-primary-pink transition-colors"
                >
                  Learn more about Succinct
                </a>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 font-viafont text-body text-dark-gray">
              <div className="flex items-center space-x-2">
                <Trophy className="w-4 h-4" />
                <span>Educational Simulator</span>
              </div>
              <span>•</span>
              <span>Zero Risk Learning</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
} 