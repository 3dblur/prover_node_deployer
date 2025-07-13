import { Switch } from '@headlessui/react'
import { Settings, Info } from 'lucide-react'
import { useSimulatorStore } from '../../store/simulatorStore'
import { cn } from '../../utils/cn'

export function ExpertModeToggle() {
  const { isExpertMode, toggleExpertMode } = useSimulatorStore()

  return (
    <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-2">
        <Settings className="w-4 h-4 text-dark-gray" />
        <span className="font-viafont text-body font-medium text-black">Expert Mode</span>
        <div className="group relative">
          <Info className="w-4 h-4 text-dark-gray cursor-help" />
          <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block">
            <div className="bg-black text-white font-viafont text-caption px-sm py-2 whitespace-nowrap border border-light-gray">
              Real integrations & advanced options
              <div className="absolute top-full right-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-black"></div>
            </div>
          </div>
        </div>
      </div>
      
      <Switch
        checked={isExpertMode}
        onChange={toggleExpertMode}
        className={cn(
          'relative inline-flex h-6 w-11 items-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary-pink focus:ring-offset-2',
          isExpertMode ? 'bg-primary-pink' : 'bg-light-gray'
        )}
      >
        <span className="sr-only">Toggle expert mode</span>
        <span
          className={cn(
            'inline-block h-4 w-4 transform bg-white transition-transform',
            isExpertMode ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </Switch>
      
      {isExpertMode && (
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-primary-pink animate-pulse"></div>
          <span className="font-viafont text-caption text-primary-pink font-medium">LIVE</span>
        </div>
      )}
    </div>
  )
} 