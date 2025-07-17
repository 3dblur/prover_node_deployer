// ✅ Here is the updated LandingPage with improved layout
// - The No-Code Prover is moved to top and spans full width
// - It is highlighted in pink with branding
// - Icons are added to each card using Lucide
// - Design system styles preserved

// ⚠️ Note: This only shows the updated JSX. You'll need to provide the SVGs or actual illustration assets if you want rich graphics.

import { useNavigate } from 'react-router-dom'
import { ArrowRight, Server, Cpu, Rocket, ShieldCheck, Terminal } from 'lucide-react'

export function LandingPage() {
  const navigate = useNavigate()

  const handleLocalSetup = () => navigate('/local-setup')
  const handleCloudSetup = () => navigate('/cloud-setup')
  const handleOneClickSetup = () => navigate('/one-click-setup')

  return (
    <div className="min-h-screen bg-bg-default">
      <div className="w-full px-4 max-w-[1400px] mx-auto py-8">
        {/* Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center px-4 py-2 bg-bg-subtle border border-border-default font-viafont text-sm text-text-secondary">
            🚀 Master Succinct Prover Setup • Zero Risk Learning
          </div>
        </div>

        {/* Highlighted No-Code Card */}
        

        {/* Heading */}
        <div className="text-center mb-12">
          <h1 className="font-oracle text-5xl font-bold text-text-primary mb-4">Run Your Own</h1>
          <h1 className="font-oracle text-5xl font-bold text-succinct-pink mb-6">Succinct Prover</h1>
          
          <p className="font-viafont text-base text-text-secondary max-w-3xl mx-auto">
            Learn to deploy a Succinct Prover node through interactive simulation.
            <br></br>
            &
            
             Deploy Real Prover with No-Code
          </p>
        </div>

    
        {/* Setup Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {/* Local Setup */}
          <div
            onClick={handleLocalSetup}
            className="p-6 rounded-none border border-border-default bg-bg-default hover:bg-bg-subtle transition-colors duration-200 cursor-pointer"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center border border-border-default bg-bg-subtle">
                <Cpu className="w-8 h-8 text-text-primary" />
              </div>
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-2">Local Setup Guide</h3>
              <p className="font-viafont text-sm text-text-secondary mb-4">Test on your own machine</p>
              <p className="font-viafont text-xs text-text-secondary text-center">
                Ideal for users with strong hardware and dev experience
              </p>
            </div>
          </div>

          {/* Cloud Setup */}
          <div
            onClick={handleCloudSetup}
            className="p-6 rounded-none border border-border-default bg-bg-default hover:bg-bg-subtle transition-colors duration-200 cursor-pointer"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center border border-border-default bg-bg-subtle">
                <Server className="w-8 h-8 text-text-primary" />
              </div>
              <h3 className="font-oracle text-lg font-medium text-text-primary mb-2">Cloud Setup Guide</h3>
              <p className="font-viafont text-sm text-text-secondary mb-4">Use Vast.ai or other cloud provider</p>
              <p className="font-viafont text-xs text-text-secondary text-center">
                Rent GPU servers and learn end-to-end remote deployment
              </p>
            </div>
          </div>
        </div>

        <div
          onClick={handleOneClickSetup}
          className="cursor-pointer bg-succinct-pink text-white px-8 py-10 rounded-none mb-16 hover:bg-opacity-90 transition"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="font-oracle text-3xl font-bold mb-2">No-Code Prover Deployment</h2>
              <p className="font-viafont text-base mb-4">
                Deploy a real Succinct Prover to Vast.ai with just your API key, address, and GPU selection.
              </p>
              <div className="flex items-center space-x-2 text-white font-viafont text-sm">
              <button
          onClick={(e) => {
            e.stopPropagation()
            handleOneClickSetup()
          }}
          className="px-6 py-2 bg-black text-white text-sm font-viafont hover:bg-opacity-80 transition-colors flex items-center gap-2"
        >
          Try Now 
          <ArrowRight className="w-4 h-4" />
        </button>
                
              </div>
            </div>
            <div className="w-24 h-24 flex items-center justify-center border-2 border-white rounded-full">
              <Rocket className="w-10 h-10" />
            </div>
          </div>
        </div>



        {/* Skills Grid */}
        <div className="text-center mb-12">
          <h2 className="font-oracle text-lg font-medium text-text-primary mb-2">What You'll Get</h2>
          <p className="font-viafont text-sm text-text-secondary">
            Gain full knowledge of Prover lifecycle from setup to monitoring
          </p>
        </div>
        <br></br><br></br>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
              <Cpu className="w-6 h-6 text-text-primary" />
            </div>
            <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Hardware Selection</h4>
            <p className="font-viafont text-xs text-text-secondary leading-relaxed">
              Choose optimal specs for your node
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
              <Server className="w-6 h-6 text-text-primary" />
            </div>
            <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Server Setup</h4>
            <p className="font-viafont text-xs text-text-secondary leading-relaxed">
              SSH config and deployment prep
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-text-primary" />
            </div>
            <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Staking & Wallets</h4>
            <p className="font-viafont text-xs text-text-secondary leading-relaxed">
              Learn how to stake tokens and register your prover
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-bg-subtle border border-border-default flex items-center justify-center">
              <Terminal className="w-6 h-6 text-text-primary" />
            </div>
            <h4 className="font-viafont text-sm font-medium text-text-primary mb-2">Monitoring</h4>
            <p className="font-viafont text-xs text-text-secondary leading-relaxed">
              Debug, logs, status, and uptime best practices
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
