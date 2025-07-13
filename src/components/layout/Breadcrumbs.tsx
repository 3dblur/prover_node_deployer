import { type ReactNode } from 'react'
import { ChevronRight, Home } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '../../utils/cn'
import { useSimulatorStore } from '../../store/simulatorStore'

export interface BreadcrumbItem {
  label: string
  href?: string
  icon?: ReactNode
  isActive?: boolean
}

export interface BreadcrumbsProps {
  items?: BreadcrumbItem[]
  className?: string
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const location = useLocation()
  const { mode, getCurrentStep, getFilteredSteps, currentStepIndex } = useSimulatorStore()
  
  // Auto-generate breadcrumbs based on current route and simulator state
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const breadcrumbs: BreadcrumbItem[] = [
      {
        label: 'Home',
        href: '/',
        icon: <Home className="w-4 h-4" />
      }
    ]

    if (location.pathname.startsWith('/simulator')) {
      breadcrumbs.push({
        label: 'Simulator',
        href: '/simulator',
      })

      const currentStep = getCurrentStep()
      const filteredSteps = getFilteredSteps()
      
      if (currentStep && filteredSteps.length > 0) {
        // Add mode indicator
        breadcrumbs.push({
          label: `${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode`,
        })

        // Add current step
        breadcrumbs.push({
          label: `Step ${currentStepIndex + 1}: ${currentStep.title}`,
          isActive: true
        })
      }
    }

    return breadcrumbs
  }

  const finalItems = items || generateBreadcrumbs()

  return (
    <nav 
      className={cn('flex items-center space-x-1 text-sm text-gray-600', className)}
      aria-label="Breadcrumb"
    >
      <ol className="flex items-center space-x-1">
        {finalItems.map((item, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && (
              <ChevronRight className="w-4 h-4 mx-1 text-gray-400" />
            )}
            
            {item.href && !item.isActive ? (
              <Link
                to={item.href}
                className="flex items-center space-x-1 hover:text-primary-600 transition-colors"
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ) : (
              <span className={cn(
                'flex items-center space-x-1',
                item.isActive ? 'text-primary-600 font-medium' : 'text-gray-600'
              )}>
                {item.icon}
                <span>{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
} 