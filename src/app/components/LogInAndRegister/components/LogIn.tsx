import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Asterisk, Eye, EyeOff, Loader2 } from 'lucide-react'
import React, { Dispatch, SetStateAction } from 'react'
import { FieldErrors, SubmitHandler, UseFormHandleSubmit, UseFormRegister } from 'react-hook-form'
import { FormStep, LoginFormData } from '../LogIn_Register'
import SocialLoginPart from './SocialLoginPart'

export default function LogIn({
  step,
  setStep,
  registerLogin,
  handleSubmitLogin,
  loginErrors,
  onSubmitLogin,
  onQuickLogin,
  showPin,
  setShowPin,
  loading,
}: {
  step: string
  setStep: Dispatch<SetStateAction<FormStep>>
  registerLogin: UseFormRegister<LoginFormData>
  handleSubmitLogin: UseFormHandleSubmit<LoginFormData>
  loginErrors: FieldErrors<LoginFormData>
  onSubmitLogin: SubmitHandler<LoginFormData>
  onQuickLogin: (role: 'admin' | 'vendor') => void
  showPin: boolean
  setShowPin: Dispatch<SetStateAction<boolean>>
  loading?: boolean
}) {
  
  // ✅ Form Submit Interceptor for formatting Phone Numbers & Emails correctly
  const handlePreSubmit: SubmitHandler<LoginFormData> = (data) => {
    let formattedIdentifier = data.identifier.trim()

    // Check if it's NOT an email (meaning it's a phone number)
    if (!formattedIdentifier.includes('@')) {
      // Remove any unwanted spaces or dashes
      formattedIdentifier = formattedIdentifier.replace(/[\s-]/g, '')

      // If number starts with '01' (11 digits), prepend '+88'
      if (formattedIdentifier.startsWith('01') && formattedIdentifier.length === 11) {
        formattedIdentifier = '+88' + formattedIdentifier
      } 
      // If number starts with '8801' (13 digits), prepend '+'
      else if (formattedIdentifier.startsWith('880') && formattedIdentifier.length === 13) {
        formattedIdentifier = '+' + formattedIdentifier
      }
      // If it already starts with '+880', it will remain as it is
    }

    // Pass the perfectly formatted data to the parent handler
    onSubmitLogin({
      ...data,
      identifier: formattedIdentifier,
    })
  }

  return (
    <div>
      {step === 'login' && (
        <form onSubmit={handleSubmitLogin(handlePreSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="identifier" className="flex items-center text-[12px] font-medium text-gray-900">
              Phone number or Email <Asterisk className="h-3 w-3 text-red-500" />
            </label>

            <Input
              id="identifier"
              type="text"
              placeholder="Enter phone or email"
              disabled={loading}
              {...registerLogin('identifier', {
                required: 'Phone number or Email is required',
                validate: (value) => {
                  if (value.includes('@')) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                    return emailRegex.test(value) || 'Invalid email format'
                  } else {
                    const phoneRegex = /^\+?[\d\s-]{10,15}$/
                    return phoneRegex.test(value) || 'Invalid phone number format'
                  }
                },
              })}
              className={loginErrors.identifier ? 'border-red-500' : ''}
            />
            {loginErrors.identifier && (
              <p className="text-sm text-red-500">{loginErrors.identifier.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="pin" className="flex items-center text-[12px] font-medium text-gray-900">
              Enter your Password <Asterisk className="h-3 w-3 text-red-500" />
            </label>
            <div className="relative">
              <Input
                id="pin"
                type={showPin ? 'text' : 'password'}
                placeholder="Enter your password"
                disabled={loading}
                {...registerLogin('pin', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                })}
                className={loginErrors.pin ? 'border-red-500' : ''}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2"
                onClick={() => setShowPin(!showPin)}
                disabled={loading}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {loginErrors.pin && <p className="text-sm text-red-500">{loginErrors.pin.message}</p>}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="rememberMe"
                {...registerLogin('rememberMe')}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                defaultChecked={false}
                disabled={loading}
              />
              <label htmlFor="rememberMe" className="text-sm text-gray-700">
                Remember me
              </label>
            </div>
            <a
              onClick={() => !loading && setStep('forgetPin')}
              className={`text-sm text-blue-600 hover:underline ${loading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              Forgot Password?
            </a>
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 text-white hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => setStep('createAccount')}
            type="button"
            disabled={loading}
          >
            Create Account
          </Button>

          <div className="relative flex items-center gap-2 py-1">
            <div className="flex-1 border-t border-dashed border-gray-200" />
            <span className="text-xs text-gray-400 whitespace-nowrap">Demo Access</span>
            <div className="flex-1 border-t border-dashed border-gray-200" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onQuickLogin('admin')}
              className="border-purple-300 text-purple-700 hover:bg-purple-50 hover:border-purple-400 text-sm font-medium"
            >
              Admin Login
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onQuickLogin('vendor')}
              className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400 text-sm font-medium"
            >
              Vendor Login
            </Button>
          </div>

          <div className="text-center text-sm text-gray-600">OR LOGIN WITH</div>
          <div className="flex justify-center space-x-2">
            <SocialLoginPart />
          </div>
        </form>
      )}
    </div>
  )
}