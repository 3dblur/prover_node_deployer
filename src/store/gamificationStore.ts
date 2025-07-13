import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  xpReward: number
  unlocked: boolean
  unlockedAt?: Date
  category: 'setup' | 'speed' | 'exploration' | 'mastery'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

export interface Badge {
  id: string
  name: string
  icon: string
  description: string
  requirements: string[]
  xpReward: number
  unlocked: boolean
  unlockedAt?: Date
}

export interface UserLevel {
  level: number
  title: string
  xpRequired: number
  rewards: string[]
  icon: string
}

export interface GamificationState {
  // User progression
  totalXP: number
  currentLevel: number
  achievements: Achievement[]
  badges: Badge[]
  streak: number
  lastActivity?: Date
  
  // Statistics
  setupsCompleted: number
  totalTimeSpent: number // in minutes
  fastestCompletion: number // in minutes
  modesExplored: string[]
  
  // Actions
  addXP: (amount: number, _reason?: string) => void
  unlockAchievement: (achievementId: string) => void
  unlockBadge: (badgeId: string) => void
  updateStreak: () => void
  recordSetupCompletion: (mode: string, timeSpent: number) => void
  getCurrentLevel: () => UserLevel
  getXPProgress: () => { current: number; required: number; percentage: number }
  getRecentActivity: () => { achievements: Achievement[]; badges: Badge[] }
  resetProgress: () => void
}

// XP values for different actions
export const XP_REWARDS = {
  STEP_COMPLETE: 10,
  SETUP_COMPLETE_LOCAL: 100,
  SETUP_COMPLETE_CLOUD: 150,
  SETUP_COMPLETE_EXPERT: 200,
  SPEED_BONUS: 50,
  STREAK_BONUS: 25,
  FIRST_TIME_BONUS: 100,
  EXPLORATION_BONUS: 75
}

// Level progression system
export const USER_LEVELS: UserLevel[] = [
  { level: 1, title: 'Novice', xpRequired: 0, rewards: ['Welcome badge'], icon: '🌱' },
  { level: 2, title: 'Learner', xpRequired: 100, rewards: ['Progress tracker'], icon: '📚' },
  { level: 3, title: 'Explorer', xpRequired: 300, rewards: ['Speed insights'], icon: '🔍' },
  { level: 4, title: 'Practitioner', xpRequired: 600, rewards: ['Expert tips'], icon: '⚡' },
  { level: 5, title: 'Specialist', xpRequired: 1000, rewards: ['Advanced features'], icon: '⭐' },
  { level: 6, title: 'Expert', xpRequired: 1500, rewards: ['Mentor status'], icon: '🏆' },
  { level: 7, title: 'Master', xpRequired: 2500, rewards: ['Master badge'], icon: '👑' },
  { level: 8, title: 'Legend', xpRequired: 4000, rewards: ['Legend status'], icon: '🚀' }
]

// Default achievements
const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-setup',
    title: 'First Steps',
    description: 'Complete your first prover setup',
    icon: '🎯',
    xpReward: XP_REWARDS.FIRST_TIME_BONUS,
    unlocked: false,
    category: 'setup',
    rarity: 'common'
  },
  {
    id: 'speed-demon',
    title: 'Speed Demon',
    description: 'Complete any setup in under 15 minutes',
    icon: '⚡',
    xpReward: XP_REWARDS.SPEED_BONUS,
    unlocked: false,
    category: 'speed',
    rarity: 'rare'
  },
  {
    id: 'explorer',
    title: 'Explorer',
    description: 'Try all three setup modes',
    icon: '🌍',
    xpReward: XP_REWARDS.EXPLORATION_BONUS,
    unlocked: false,
    category: 'exploration',
    rarity: 'epic'
  },
  {
    id: 'perfectionist',
    title: 'Perfectionist',
    description: 'Complete a setup with 100% completion rate',
    icon: '💎',
    xpReward: 200,
    unlocked: false,
    category: 'mastery',
    rarity: 'epic'
  },
  {
    id: 'expert-mode',
    title: 'Expert Mode Warrior',
    description: 'Complete Expert Mode setup',
    icon: '🔥',
    xpReward: XP_REWARDS.SETUP_COMPLETE_EXPERT,
    unlocked: false,
    category: 'mastery',
    rarity: 'legendary'
  },
  {
    id: 'streak-master',
    title: 'Streak Master',
    description: 'Maintain a 7-day activity streak',
    icon: '📅',
    xpReward: 300,
    unlocked: false,
    category: 'exploration',
    rarity: 'rare'
  }
]

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      // Initial state
      totalXP: 0,
      currentLevel: 1,
      achievements: DEFAULT_ACHIEVEMENTS,
      badges: [],
      streak: 0,
      setupsCompleted: 0,
      totalTimeSpent: 0,
      fastestCompletion: Infinity,
      modesExplored: [],

      // Actions
      addXP: (amount: number, _reason?: string) => {
        const { totalXP, currentLevel } = get()
        const newTotalXP = totalXP + amount
        const newLevelIndex = USER_LEVELS.findIndex(level => newTotalXP < level.xpRequired)
        const calculatedLevel = newLevelIndex === -1 ? USER_LEVELS.length : newLevelIndex

        // Update state
        set({
          totalXP: newTotalXP,
          currentLevel: Math.max(currentLevel, calculatedLevel)
        })

        // Check for level up achievements
        if (calculatedLevel > currentLevel) {
          // Trigger level up celebration
          console.log(`🎉 Level up! You reached ${USER_LEVELS[calculatedLevel - 1]?.title}`)
        }
      },

      unlockAchievement: (achievementId) => {
        set((state) => ({
          achievements: state.achievements.map(achievement =>
            achievement.id === achievementId
              ? { ...achievement, unlocked: true, unlockedAt: new Date() }
              : achievement
          )
        }))

        // Award XP for achievement
        const achievement = get().achievements.find(a => a.id === achievementId)
        if (achievement && !achievement.unlocked) {
          get().addXP(achievement.xpReward, `Achievement: ${achievement.title}`)
        }
      },

      unlockBadge: (badgeId) => {
        set((state) => ({
          badges: state.badges.map(badge =>
            badge.id === badgeId
              ? { ...badge, unlocked: true, unlockedAt: new Date() }
              : badge
          )
        }))
      },

      updateStreak: () => {
        const { lastActivity } = get()
        const now = new Date()
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        
        if (lastActivity) {
          const lastDate = new Date(lastActivity.getFullYear(), lastActivity.getMonth(), lastActivity.getDate())
          const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))
          
          if (diffDays === 1) {
            // Consecutive day
            set((state) => ({ 
              streak: state.streak + 1,
              lastActivity: now
            }))
          } else if (diffDays > 1) {
            // Streak broken
            set({ streak: 1, lastActivity: now })
          }
          // Same day - no change needed
        } else {
          // First activity
          set({ streak: 1, lastActivity: now })
        }

        // Check streak achievements
        const { streak } = get()
        if (streak >= 7) {
          get().unlockAchievement('streak-master')
        }
      },

      recordSetupCompletion: (mode, timeSpent) => {
        const { setupsCompleted, fastestCompletion, modesExplored } = get()
        
        set({
          setupsCompleted: setupsCompleted + 1,
          totalTimeSpent: get().totalTimeSpent + timeSpent,
          fastestCompletion: Math.min(fastestCompletion, timeSpent),
          modesExplored: modesExplored.includes(mode) ? modesExplored : [...modesExplored, mode]
        })

        // Award XP based on mode
        const xpReward = {
          local: XP_REWARDS.SETUP_COMPLETE_LOCAL,
          cloud: XP_REWARDS.SETUP_COMPLETE_CLOUD,
          expert: XP_REWARDS.SETUP_COMPLETE_EXPERT
        }[mode] || XP_REWARDS.SETUP_COMPLETE_LOCAL

        get().addXP(xpReward, `Completed ${mode} setup`)

        // Check achievements
        if (setupsCompleted === 0) {
          get().unlockAchievement('first-setup')
        }
        
        if (timeSpent <= 15) {
          get().unlockAchievement('speed-demon')
        }

        if (mode === 'expert') {
          get().unlockAchievement('expert-mode')
        }

        if (get().modesExplored.length >= 3) {
          get().unlockAchievement('explorer')
        }

        get().updateStreak()
      },

      getCurrentLevel: () => {
        const { currentLevel } = get()
        return USER_LEVELS[currentLevel - 1] || USER_LEVELS[0]
      },

      getXPProgress: () => {
        const { totalXP, currentLevel } = get()
        const currentLevelData = USER_LEVELS[currentLevel - 1]
        const nextLevelData = USER_LEVELS[currentLevel]
        
        if (!nextLevelData) {
          return { current: totalXP, required: currentLevelData.xpRequired, percentage: 100 }
        }

        const currentLevelXP = totalXP - currentLevelData.xpRequired
        const requiredForNext = nextLevelData.xpRequired - currentLevelData.xpRequired
        const percentage = Math.min(100, (currentLevelXP / requiredForNext) * 100)

        return {
          current: currentLevelXP,
          required: requiredForNext,
          percentage
        }
      },

      getRecentActivity: () => {
        const { achievements, badges } = get()
        const recent = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days

        return {
          achievements: achievements.filter(a => a.unlockedAt && a.unlockedAt > recent),
          badges: badges.filter(b => b.unlockedAt && b.unlockedAt > recent)
        }
      },

      resetProgress: () => {
        set({
          totalXP: 0,
          currentLevel: 1,
          achievements: DEFAULT_ACHIEVEMENTS,
          badges: [],
          streak: 0,
          lastActivity: undefined,
          setupsCompleted: 0,
          totalTimeSpent: 0,
          fastestCompletion: Infinity,
          modesExplored: []
        })
      }
    }),
    {
      name: 'prover-sim-gamification',
      partialize: (state) => ({
        totalXP: state.totalXP,
        currentLevel: state.currentLevel,
        achievements: state.achievements,
        badges: state.badges,
        streak: state.streak,
        lastActivity: state.lastActivity,
        setupsCompleted: state.setupsCompleted,
        totalTimeSpent: state.totalTimeSpent,
        fastestCompletion: state.fastestCompletion,
        modesExplored: state.modesExplored
      })
    }
  )
) 