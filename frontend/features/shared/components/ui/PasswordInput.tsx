'use client';

import { forwardRef, useState, InputHTMLAttributes } from 'react';
import { LockIcon, EyeIcon, EyeOffIcon } from './FormIcons';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  hasError?: boolean;
};

const PasswordInput = forwardRef<HTMLInputElement, Props>(function PasswordInput(
  { hasError, ...props },
  ref,
) {
  const [show, setShow] = useState(false);

  return (
    <div className={`flex items-center border rounded-lg px-3 py-2.5 gap-2 transition-colors ${hasError ? 'border-danger' : 'border-gray-300 focus-within:border-primary'}`}>
      <LockIcon />
      <input
        {...props}
        ref={ref}
        type={show ? 'text' : 'password'}
        className="flex-1 outline-none text-sm placeholder-gray-400"
      />
      <button type="button" onClick={() => setShow((s) => !s)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
        {show ? <EyeIcon /> : <EyeOffIcon />}
      </button>
    </div>
  );
});

export default PasswordInput;
