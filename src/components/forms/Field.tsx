import * as React from "react"
import { cn } from "@/lib/utils"

interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
  description?: string
  error?: string
  required?: boolean
  disabled?: boolean
  children: React.ReactNode
}

/** Lo que el campo le pasa a su control, si no lo trae. */
type InjectedProps = Pick<React.InputHTMLAttributes<HTMLInputElement>, "id" | "disabled" | "aria-invalid" | "aria-describedby">

export function Field({
  label,
  description,
  error,
  required,
  disabled,
  className,
  children,
  ...props
}: FieldProps) {
  const id = React.useId()
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`

  return (
    <div className={cn("space-y-1.5 w-full", className)} {...props}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={id}
            className={cn(
              "text-sm font-bold text-text-primary leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
              disabled && "opacity-70 cursor-not-allowed"
            )}
          >
            {label}
            {required && (
              // Con su propio interlineado haría el rótulo más alto y el campo no cuadraría con el de al lado.
              <span className="ml-1 leading-none text-status-negative" aria-hidden="true">
                *
              </span>
            )}
          </label>
        </div>
      )}
      
      <div className="relative">
        {/* We inject the id into the child if it's a valid element and doesn't have one */}
        {React.Children.map(children, (child) => {
          if (React.isValidElement<InjectedProps>(child)) {
            return React.cloneElement(child, {
              id: child.props.id || id,
              disabled: child.props.disabled || disabled,
              // Con error, el control se pinta en su estado de error (borde y anillo destructivos).
              "aria-invalid": error ? true : child.props["aria-invalid"],
              "aria-describedby": cn(
                child.props["aria-describedby"],
                description && descriptionId,
                error && errorId
              ) || undefined,
            })
          }
          return child
        })}
      </div>

      {description && !error && (
        <p
          id={descriptionId}
          className="text-ui text-text-secondary leading-relaxed"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          className="text-ui font-medium text-status-negative animate-in fade-in slide-in-from-top-1 duration-moderate"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export function FieldLabel({ children, className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn("text-sm font-bold text-text-primary", className)} {...props}>
      {children}
    </label>
  )
}

export function FieldDescription({ children, className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-ui text-text-secondary", className)} {...props}>
      {children}
    </p>
  )
}

export function FieldError({ children, className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-ui font-medium text-status-negative", className)} {...props}>
      {children}
    </p>
  )
}
