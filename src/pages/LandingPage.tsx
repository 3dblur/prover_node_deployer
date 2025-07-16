import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function LandingPage() {
  const navigate = useNavigate()

  const handleLocalSetup = () => {
    navigate('/local-setup')
  }

  const handleCloudSetup = () => {
    navigate('/cloud-setup')
  }

  const handleOneClickSetup = () => {
    navigate('/one-click-setup')
  }

  return (
    <div className="min-h-screen bg-bg-default">
      <div className="w-full px-4" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div className="py-16">
          {/* Header Badge */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center px-4 py-2 bg-bg-subtle border border-border-default font-viafont text-sm text-text-secondary">
              🚀 Master Succinct Prover Setup • Zero Risk Learning
            </div>
          </div>

          {/* Main Heading */}
          <div className="text-center mb-12">
            <h1 className="font-oracle text-5xl font-bold text-text-primary mb-4">
              Run Your Own
            </h1>
            <h1 className="font-oracle text-5xl font-bold text-succinct-pink mb-6">
              Succinct Prover
            </h1>
            <p className="font-oracle text-lg font-medium text-text-secondary mb-4">
              No Code, No Wallet Required (Yet!)
            </p>
            <p className="font-viafont text-base text-text-secondary max-w-3xl mx-auto">
              Learn how to set up a Succinct Prover node through interactive simulation. 
              Choose your path: test locally, learn cloud deployment, or dive into expert mode.
            </p>
          </div>

          {/* Benefits Row */}
          <div className="flex flex-wrap justify-center gap-8 mb-16">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 rounded-full bg-status-success flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="font-viafont text-sm text-text-primary">100% Free Learning</span>
              <div className="w-6 h-6 rounded-full bg-bg-subtle flex items-center justify-center">
                <span className="font-viafont text-xs text-text-secondary">3</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 rounded-full bg-status-success flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="font-viafont text-sm text-text-primary">15-30 Min Setup</span>
              <div className="w-6 h-6 rounded-full bg-bg-subtle flex items-center justify-center">
                <span className="font-viafont text-xs text-text-secondary">3</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 rounded-full bg-status-success flex items-center justify-center">
                <span className="font-viafont text-xs text-white font-bold">○</span>
              </div>
              <span className="font-viafont text-sm text-text-primary">Production Ready</span>
              <span className="font-viafont text-sm text-text-secondary">Risk-Free Practice</span>
            </div>
          </div>

          {/* Setup Options Labels */}
          <div className="grid grid-cols-3 gap-8 mb-4">
            <div className="text-center">
              <div className="font-viafont text-sm text-text-secondary mb-1">Setup Options</div>
              <div className="font-viafont text-lg font-medium text-text-primary">3</div>
            </div>
            <div className="text-center">
              <div className="font-viafont text-sm text-text-secondary mb-1">Min Fields</div>
              <div className="font-viafont text-lg font-medium text-text-primary">3</div>
            </div>
            <div className="text-center">
              <div className="font-viafont text-sm text-text-secondary mb-1">Real Deploy</div>
              <div className="font-viafont text-lg font-medium text-text-primary">100%</div>
            </div>
          </div>

          {/* Main Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            {/* Local Setup Card */}
            <div 
              className="p-6 rounded-none border border-border-default bg-bg-default hover:bg-bg-subtle transition-colors duration-200 cursor-pointer"
              onClick={handleLocalSetup}
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-text-primary"></div>
                </div>
                <h3 className="font-oracle text-lg font-medium text-text-primary mb-2">Local Setup</h3>
                <p className="font-viafont text-sm text-text-secondary mb-4">Test locally on your machine</p>
                <div className="space-y-1">
                  <div className="font-viafont text-sm text-text-primary">3 Steps • Skip GPU rental</div>
                </div>
              </div>
              <p className="font-viafont text-xs text-text-secondary text-center leading-relaxed">
                Perfect for users with capable hardware wanting immediate hands-on experience
              </p>
            </div>

            {/* Cloud Provider Card */}
            <div 
              className="p-6 rounded-none border border-border-default bg-bg-default hover:bg-bg-subtle transition-colors duration-200 cursor-pointer"
              onClick={handleCloudSetup}
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full border-2 border-text-primary"></div>
                </div>
                <h3 className="font-oracle text-lg font-medium text-text-primary mb-2">Cloud Provider</h3>
                <p className="font-viafont text-sm text-text-secondary mb-4">Rent a GPU and deploy remotely</p>
                <div className="space-y-1">
                  <div className="font-viafont text-sm text-text-primary">4 Steps • Complete guided setup</div>
                </div>
              </div>
              <p className="font-viafont text-xs text-text-secondary text-center leading-relaxed">
                Master Vast.ai deployment with comprehensive cloud setup including help tutorials
              </p>
            </div>

            {/* One-Click Prover Setup Card */}
            <div 
              className="p-6 rounded-none border border-border-default bg-bg-default hover:bg-bg-subtle transition-colors duration-200 cursor-pointer"
              onClick={handleOneClickSetup}
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <svg className="w-6 h-6 text-text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <h3 className="font-oracle text-lg font-medium text-text-primary mb-2">One-Click Prover Setup</h3>
                <p className="font-viafont text-sm text-text-secondary mb-4">Deploy real prover to cloud instantly</p>
                <div className="space-y-1">
                  <div className="font-viafont text-sm text-text-primary">3 Fields • Real deployment</div>
                </div>
              </div>
              <p className="font-viafont text-xs text-text-secondary text-center leading-relaxed">
                Skip the learning - deploy a real Succinct Prover to Vast.ai with just your API key, prover address, and GPU selection
              </p>
              <div className="mt-4 flex justify-center">
                <div className="inline-flex items-center space-x-2 text-succinct-pink">
                  <span className="font-viafont text-sm font-medium">Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* What You'll Master Section */}
          <div className="text-center mb-12">
            <h2 className="font-oracle text-lg font-medium text-text-primary mb-2">What You'll Master</h2>
            <p className="font-viafont text-sm text-text-secondary">
              Complete hands-on experience with every aspect of Succinct Prover deployment
            </p>
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                <div className="w-6 h-6 border border-text-primary"></div>
              </div>
              <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">GPU Selection</h4>
              <p className="font-viafont text-xs text-text-secondary leading-relaxed">
                Learn to choose the right hardware for optimal prover performance and cost efficiency
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border border-text-primary"></div>
              </div>
              <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Server Setup</h4>
              <p className="font-viafont text-xs text-text-secondary leading-relaxed">
                Master SSH key generation, server connections, and remote environment configuration
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                <svg className="w-6 h-6 text-text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
              </div>
              <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Token Staking</h4>
              <p className="font-viafont text-xs text-text-secondary leading-relaxed">
                Practice MetaMask integration and testPROVE token staking procedures
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border-2 border-text-primary flex items-center justify-center">
                  <div className="w-2 h-2 bg-text-primary rounded-full"></div>
                </div>
              </div>
              <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Monitoring</h4>
              <p className="font-viafont text-xs text-text-secondary leading-relaxed">
                Learn real-time performance tracking, log analysis, and troubleshooting
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 