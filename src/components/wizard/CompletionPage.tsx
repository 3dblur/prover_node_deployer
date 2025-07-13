import { Button, Card, CardContent, CardTitle } from '../common'
import { useSimulatorStore } from '../../store/simulatorStore'
import { useGamificationStore } from '../../store/gamificationStore'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { ArrowRight, CheckCircle, ExternalLink, Repeat, Share2, Star, TrendingUp } from 'lucide-react'

export function CompletionPage() {
  const navigate = useNavigate()
  const { 
    mode, 
    getElapsedTime, 
    getFilteredSteps, 
    completedSteps,
    resetProgress,
  } = useSimulatorStore()

  const {
    totalXP,
    getCurrentLevel,
    getXPProgress,
    achievements,
    recordSetupCompletion,
    setupsCompleted,
    fastestCompletion,
    streak
  } = useGamificationStore()

  const elapsedTime = getElapsedTime()
  const filteredSteps = getFilteredSteps()
  const completionRate = (completedSteps.length / filteredSteps.length) * 100
  const currentLevel = getCurrentLevel()
  const xpProgress = getXPProgress()
  const unlockedAchievements = achievements.filter(a => a.unlocked)

  // Record completion when component mounts
  useEffect(() => {
    if (elapsedTime && mode) {
      const elapsedMinutes = parseInt(elapsedTime.replace(/[^0-9]/g, '')) || 0
      recordSetupCompletion(mode, elapsedMinutes)
    }
  }, [elapsedTime, mode, recordSetupCompletion])

  const getModeDetails = () => {
    switch (mode) {
      case 'local':
        return {
          title: 'Local Setup Complete!',
          description: 'You\'ve successfully learned how to set up a Succinct Prover on your local machine',
          nextSteps: [
            'Try the Cloud Provider setup to learn remote deployment',
            'Explore Expert Mode for real-world integrations',
            'Join the Succinct community Discord'
          ],
          xpReward: 100
        }
      case 'cloud':
        return {
          title: 'Cloud Deployment Mastered!',
          description: 'You\'ve completed the full cloud provider setup workflow',
          nextSteps: [
            'Deploy a real prover using the knowledge you\'ve gained',
            'Try Expert Mode with live integrations',
            'Share your experience with the community'
          ],
          xpReward: 150
        }
      case 'expert':
        return {
          title: 'Expert Setup Complete!',
          description: 'You\'ve mastered the advanced Succinct Prover deployment process',
          nextSteps: [
            'Deploy your production prover',
            'Monitor and optimize your prover performance',
            'Contribute to the Succinct ecosystem'
          ],
          xpReward: 200
        }
      default:
        return {
          title: 'Setup Complete!',
          description: 'You\'ve completed the Succinct Prover setup simulation',
          nextSteps: ['Explore other setup modes', 'Deploy for real'],
          xpReward: 100
        }
    }
  }

  const modeDetails = getModeDetails()

  const handleTryAgain = () => {
    resetProgress()
    navigate('/')
  }

  const handleTryDifferentMode = () => {
    navigate('/')
  }

  const getPersonalBests = () => {
    return [
      { label: 'Setups Completed', value: setupsCompleted, icon: '🎯' },
      { label: 'Fastest Time', value: fastestCompletion === Infinity ? '--' : `${fastestCompletion}m`, icon: '⚡' },
      { label: 'Current Streak', value: `${streak} days`, icon: '🔥' },
      { label: 'Total XP', value: totalXP.toLocaleString(), icon: '⭐' }
    ]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full space-y-8">
        {/* Celebration Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {modeDetails.title}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-6">
            {modeDetails.description}
          </p>
          
          {/* Level & XP Display */}
          <div className="bg-white rounded-lg p-6 mx-auto max-w-md border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{currentLevel.icon}</span>
                <div>
                  <div className="font-bold text-gray-900">{currentLevel.title}</div>
                  <div className="text-sm text-gray-500">Level {currentLevel.level}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary-600">+{modeDetails.xpReward} XP</div>
                <div className="text-sm text-gray-500">Earned</div>
              </div>
            </div>
            
            {/* XP Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
              <div 
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${xpProgress.percentage}%` }}
              />
            </div>
            <div className="text-xs text-gray-500 text-center">
              {xpProgress.current} / {xpProgress.required} XP to next level
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                {completedSteps.length}/{filteredSteps.length}
              </div>
              <div className="text-sm text-gray-500">Steps Completed</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {elapsedTime || '--'}m
              </div>
              <div className="text-sm text-gray-500">Time Taken</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {Math.round(completionRate)}%
              </div>
              <div className="text-sm text-gray-500">Completion Rate</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {unlockedAchievements.length}
              </div>
              <div className="text-sm text-gray-500">Achievements</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Achievements */}
          <Card>
            <div className="p-6">
              <CardTitle className="mb-4">🏆 Recent Achievements</CardTitle>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {unlockedAchievements.length > 0 ? (
                  unlockedAchievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex items-center space-x-3 p-3 rounded-lg bg-green-50 border border-green-200"
                    >
                      <span className="text-2xl">{achievement.icon}</span>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 flex items-center space-x-2">
                          <span>{achievement.title}</span>
                          <span className={`px-2 py-1 rounded text-xs ${
                            achievement.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' :
                            achievement.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                            achievement.rarity === 'rare' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {achievement.rarity}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">{achievement.description}</div>
                        <div className="text-xs text-green-600 font-medium">+{achievement.xpReward} XP</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Star className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Complete more setups to unlock achievements!</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Personal Bests */}
          <Card>
            <div className="p-6">
              <CardTitle className="mb-4">📊 Your Progress</CardTitle>
              <div className="space-y-4">
                {getPersonalBests().map((stat, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{stat.icon}</span>
                      <span className="text-gray-700">{stat.label}</span>
                    </div>
                    <span className="font-bold text-gray-900">{stat.value}</span>
                  </div>
                ))}
              </div>
              
              {/* Next Steps */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-medium text-gray-900 mb-3">🚀 What's Next?</h4>
                <div className="space-y-2">
                  {modeDetails.nextSteps.map((step, index) => (
                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                      <ArrowRight className="w-4 h-4 text-primary-600" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            onClick={handleTryDifferentMode}
            className="bg-primary-600 hover:bg-primary-700"
          >
            <TrendingUp className="mr-2 w-5 h-5" />
            Try Different Mode
          </Button>
          
          <Button
            size="lg"
            variant="secondary"
            onClick={handleTryAgain}
          >
            <Repeat className="mr-2 w-5 h-5" />
            Practice Again
          </Button>
          
          <Button
            size="lg"
            variant="ghost"
            onClick={() => window.open('https://docs.succinct.xyz', '_blank')}
          >
            <ExternalLink className="mr-2 w-5 h-5" />
            Deploy for Real
          </Button>
        </div>

        {/* Social Sharing */}
        <div className="text-center">
          <p className="text-gray-600 mb-4">Share your achievement!</p>
          <Button
            variant="ghost"
            onClick={() => {
              const text = `Just completed the Succinct Prover ${mode} setup in ${elapsedTime}m! 🚀 Reached Level ${currentLevel.level} (${currentLevel.title}) with ${totalXP} XP! #SuccinctProver #ZKProof`
              if (navigator.share) {
                navigator.share({ text })
              } else {
                navigator.clipboard.writeText(text)
              }
            }}
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share Progress
          </Button>
        </div>
      </div>
    </div>
  )
} 