
import { useState } from "react";

function PasswordInput({
                           id,
                           name,
                           value,
                           onChange,
                           placeholder,
                           autoComplete,
                           required = false,
                           minLength,
                           maxLength,
                           className = "",
                       }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative w-full">
            {/* Hide browser's native password reveal icons */}
            <style>
                {`
                    input.password-input::-ms-reveal,
                    input.password-input::-ms-clear {
                        display: none;
                    }

                    input.password-input::-webkit-credentials-auto-fill-button {
                        visibility: hidden;
                        display: none !important;
                        pointer-events: none;
                    }
                `}
            </style>

            <input
                id={id}
                type={showPassword ? "text" : "password"}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required={required}
                minLength={minLength}
                maxLength={maxLength}
                className={`password-input ${className} pr-12`}
            />

            <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 z-10 flex items-center justify-center px-4 text-slate-400 transition hover:text-violet-400 focus:outline-none"
            >
                {showPassword ? (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a15.7 15.7 0 01-4 4.5" />
                        <path d="M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a10.4 10.4 0 004-.8" />
                    </svg>
                ) : (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                )}
            </button>
        </div>
    );
}

export default PasswordInput;
