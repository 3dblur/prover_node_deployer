import { useState } from 'react'
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react'
import { Button } from '../common'

interface UserFeedbackProps {
  instanceId: string
  onFeedbackSubmit?: (worked: boolean, notes: string) => void
}

export function UserFeedback({ instanceId, onFeedbackSubmit }: UserFeedbackProps) {
  const [feedback, setFeedback] = useState<boolean | null>(null)
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (feedback === null) return
    
    setSubmitting(true)
    try {
      onFeedbackSubmit?.(feedback, notes)
      setSubmitted(true)
      console.log(`📝 User feedback submitted for ${instanceId}: ${feedback ? 'WORKED' : 'FAILED'} - ${notes}`)
    } catch (error) {
      console.error('Failed to submit feedback:', error)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 p-md">
        <div className="flex items-center space-x-sm">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <h4 className="font-viafont text-caption font-medium text-green-900">
            Feedback Submitted
          </h4>
        </div>
        <p className="font-viafont text-caption text-green-800 mt-2">
          Thank you! Your feedback helps us improve deployment success rates.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-blue-50 border border-blue-200 p-md">
      <div className="flex items-center space-x-sm mb-sm">
        <MessageSquare className="w-5 h-5 text-blue-600" />
        <h4 className="font-viafont text-caption font-medium text-blue-900">
          Instance Feedback
        </h4>
      </div>
      
      <p className="font-viafont text-caption text-blue-800 mb-md">
        Is your prover working correctly? Help us track deployment success rates.
      </p>
      
      <div className="space-y-sm">
        {/* Feedback buttons */}
        <div className="flex space-x-sm">
          <Button
            size="sm"
            variant={feedback === true ? "primary" : "outline"}
            onClick={() => setFeedback(true)}
            className={feedback === true ? "bg-green-600 text-white" : "border-green-600 text-green-600 hover:bg-green-50"}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Working
          </Button>
          
          <Button
            size="sm"
            variant={feedback === false ? "primary" : "outline"}
            onClick={() => setFeedback(false)}
            className={feedback === false ? "bg-red-600 text-white" : "border-red-600 text-red-600 hover:bg-red-50"}
          >
            <XCircle className="w-4 h-4 mr-2" />
            Not Working
          </Button>
        </div>
        
        {/* Notes textarea */}
        <div>
          <label className="block font-viafont text-caption font-medium text-blue-900 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any details about the deployment or issues encountered..."
            className="w-full h-20 px-3 py-2 border border-blue-300 bg-white font-viafont text-caption placeholder:text-blue-400 focus:outline-none focus:border-blue-500 transition-colors duration-200 rounded-sm resize-none"
          />
        </div>
        
        {/* Submit button */}
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={feedback === null || submitting}
            className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </div>
      </div>
    </div>
  )
} 