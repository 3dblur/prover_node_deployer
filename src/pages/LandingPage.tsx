import { useNavigate } from 'react-router-dom'
import { ArrowRight, Cpu, Cloud, Settings, CheckCircle, Clock, Shield, Target, Zap } from 'lucide-react'
import { Button, Card, CardContent, CardDescription, CardTitle } from '../components/common'
import { useSimulatorStore, type SetupMode } from '../store/simulatorStore'

export function LandingPage() {
  const navigate = useNavigate()
  const { setMode, resetProgress } = useSimulatorStore()

  const handleStartSimulator = (mode: SetupMode) => {
    resetProgress()
    setMode(mode)
    navigate('/simulator')
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-container mx-auto px-gutter py-xxl">
        {/* Hero Section */}
        <div className="text-center mb-xxl">
          <div className="inline-flex items-center justify-center px-md py-2 bg-white border border-light-gray font-viafont text-caption font-medium mb-xl">
            🚀 Master Succinct Prover Setup • Zero Risk Learning
          </div>
          
          <h1 className="font-oracle text-heading-main text-black mb-xl">
            Run Your Own
            <span className="block text-primary-pink">Succinct Prover</span>
          </h1>
          
          <p className="font-oracle text-heading-sub text-dark-gray mb-md max-w-3xl mx-auto">
            No Code, No Wallet Required (Yet!)
          </p>
          
          <p className="font-viafont text-body text-dark-gray max-w-2xl mx-auto mb-xl">
            Learn how to set up a Succinct Prover node through interactive simulation. 
            Choose your path: test locally, learn cloud deployment, or dive into expert mode.
          </p>

          {/* Key Benefits */}
          <div className="flex flex-wrap justify-center gap-xl mb-xl font-viafont text-caption">
            <div className="flex items-center space-x-2 text-success-green">
              <CheckCircle className="w-5 h-5" />
              <span>100% Free Learning</span>
            </div>
            <div className="flex items-center space-x-2 text-primary-pink">
              <Clock className="w-5 h-5" />
              <span>15-30 Min Setup</span>
            </div>
            <div className="flex items-center space-x-2 text-primary-pink">
              <Target className="w-5 h-5" />
              <span>Production Ready</span>
            </div>
            <div className="flex items-center space-x-2 text-warning-yellow">
              <Shield className="w-5 h-5" />
              <span>Risk-Free Practice</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-xl max-w-md mx-auto mb-xxl">
            <div className="text-center">
              <div className="font-oracle text-heading-sub text-black">3</div>
              <div className="font-viafont text-caption text-dark-gray">Setup Options</div>
            </div>
            <div className="text-center">
              <div className="font-oracle text-heading-sub text-black">3</div>
              <div className="font-viafont text-caption text-dark-gray">Min Fields</div>
            </div>
            <div className="text-center">
              <div className="font-oracle text-heading-sub text-black">100%</div>
              <div className="font-viafont text-caption text-dark-gray">Real Deploy</div>
            </div>
          </div>
        </div>

        {/* Setup Mode Selection */}
        <div className="grid md:grid-cols-3 gap-xl mb-xxl">
          {/* Local Setup */}
          <Card variant="interactive" onClick={() => handleStartSimulator('local')}>
            <CardContent className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-light-gray mb-md">
                <Cpu className="w-8 h-8 text-primary-pink" />
              </div>
              <CardTitle className="mb-sm">Local Setup</CardTitle>
              <CardDescription className="mb-md">
                Test locally on your machine
              </CardDescription>
              <div className="font-viafont text-caption text-dark-gray mb-md">
                <strong>7 Steps</strong> • Skip GPU rental
              </div>
              <p className="font-viafont text-caption text-dark-gray mb-xl">
                Perfect for users with capable hardware wanting immediate hands-on experience
              </p>
              <Button className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Start Local Setup
              </Button>
            </CardContent>
          </Card>

          {/* Cloud Provider */}
          <Card variant="interactive" className="border-primary-pink border-2" onClick={() => handleStartSimulator('cloud')}>
            <CardContent className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-primary-pink mb-md">
                <Cloud className="w-8 h-8 text-primary-pink" />
              </div>
              <CardTitle className="mb-sm">Cloud Provider</CardTitle>
              <CardDescription className="mb-md">
                Rent a GPU and deploy remotely
              </CardDescription>
              <div className="font-viafont text-caption text-dark-gray mb-md">
                <strong>3 Steps</strong> • Complete simulation
              </div>
              <p className="font-viafont text-caption text-dark-gray mb-xl">
                Master Vast.ai deployment: Setup Billing, Create Instance, Open Instance with detailed substeps
              </p>
              <Button className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Start Cloud Setup
              </Button>
            </CardContent>
          </Card>

          {/* One-Click Prover Setup */}
          <Card variant="interactive" className="border-success-green border-2" onClick={() => navigate('/one-click-setup')}>
            <CardContent className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-success-green mb-md">
                <Zap className="w-8 h-8 text-success-green" />
              </div>
              <CardTitle className="mb-sm">One-Click Prover Setup</CardTitle>
              <CardDescription className="mb-md">
                Deploy real prover to cloud instantly
              </CardDescription>
              <div className="font-viafont text-caption text-dark-gray mb-md">
                <strong>3 Fields</strong> • Real deployment
              </div>
              <p className="font-viafont text-caption text-dark-gray mb-xl">
                Skip the learning - deploy a real Succinct Prover to Vast.ai with just your API key, prover address, and GPU selection
              </p>
              <Button variant="secondary" className="w-full bg-success-green text-white hover:bg-success-green/90" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Deploy Now
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Features Preview */}
        <div className="text-center mb-xxl">
          <h2 className="font-oracle text-heading-main text-black mb-md">
            What You'll Master
          </h2>
          <p className="font-viafont text-body text-dark-gray mb-xxl max-w-2xl mx-auto">
            Complete hands-on experience with every aspect of Succinct Prover deployment
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-xl">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-light-gray mb-md">
                <Cpu className="w-8 h-8 text-primary-pink" />
              </div>
              <h4 className="font-oracle text-heading-sub text-black mb-sm">GPU Selection</h4>
              <p className="font-viafont text-caption text-dark-gray">Learn to choose the right hardware for optimal prover performance and cost efficiency</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-light-gray mb-md">
                <Cloud className="w-8 h-8 text-success-green" />
              </div>
              <h4 className="font-oracle text-heading-sub text-black mb-sm">Server Setup</h4>
              <p className="font-viafont text-caption text-dark-gray">Master SSH key generation, server connections, and remote environment configuration</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-light-gray mb-md">
                <Zap className="w-8 h-8 text-warning-yellow" />
              </div>
              <h4 className="font-oracle text-heading-sub text-black mb-sm">Token Staking</h4>
              <p className="font-viafont text-caption text-dark-gray">Practice MetaMask integration and testPROVE token staking procedures</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-light-gray mb-md">
                <Settings className="w-8 h-8 text-dark-gray" />
              </div>
              <h4 className="font-oracle text-heading-sub text-black mb-sm">Monitoring</h4>
              <p className="font-viafont text-caption text-dark-gray">Learn real-time performance tracking, log analysis, and troubleshooting</p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-primary-pink p-xxl text-center text-white border border-primary-pink">
          <h2 className="font-oracle text-heading-main mb-md">
            Ready to Become a Prover Expert?
          </h2>
          <p className="font-viafont text-body mb-xl max-w-2xl mx-auto opacity-90">
            Join thousands of developers who've mastered Succinct Prover deployment through our interactive simulator
          </p>
          <div className="flex flex-col sm:flex-row gap-md justify-center">
            <Button 
              size="lg" 
              variant="secondary" 
              onClick={() => navigate('/one-click-setup')}
              className="bg-success-green text-white border-success-green hover:bg-success-green/90"
            >
              Deploy Real Prover <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg" 
              variant="secondary" 
              onClick={() => handleStartSimulator('cloud')}
              className="bg-white text-primary-pink border-white hover:bg-white hover:text-primary-pink"
            >
              Learn Cloud Setup <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => handleStartSimulator('local')}
              className="border-white text-white hover:bg-white hover:text-primary-pink"
            >
              Try Local Setup
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 