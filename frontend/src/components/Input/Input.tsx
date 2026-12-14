import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  icon?: React.ReactNode
  endIcon?: React.ReactNode
  endIconLabel?: string
  onEndIconClick?: () => void
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, endIcon, endIconLabel, onEndIconClick, id, ...props }, ref) => (
    <div className="login-field">
      <label htmlFor={id} className="login-label">{label}</label>
      <div className={`login-input-wrap${error ? ' login-input-wrap--error' : ''}`}>
        <span className="login-input-icon" aria-hidden="true">{icon}</span>
        <input
          {...props}
          id={id}
          ref={ref}
          className="login-input"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {endIcon && (
          <button
            type="button"
            className="login-reveal"
            aria-label={endIconLabel}
            onClick={onEndIconClick}
            disabled={props.disabled}
          >
            {endIcon}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="login-field-error">{error}</p>}
    </div>
  )
)

Input.displayName = 'Input'
