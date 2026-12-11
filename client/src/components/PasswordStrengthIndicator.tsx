import React from 'react';

interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const calculateStrength = (pwd: string): { score: number; label: string; color: string } => {
    let score = 0;
    
    // Length check
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    
    // Character variety
    if (/[a-z]/.test(pwd)) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^a-zA-Z0-9]/.test(pwd)) score += 1;
    
    // Determine strength level
    if (score <= 2) return { score: 1, label: 'Fraca', color: 'bg-red-500' };
    if (score <= 4) return { score: 2, label: 'Média', color: 'bg-yellow-500' };
    if (score <= 5) return { score: 3, label: 'Boa', color: 'bg-blue-500' };
    return { score: 4, label: 'Forte', color: 'bg-green-500' };
  };

  const strength = calculateStrength(password);

  if (!password) {
    return null;
  }

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${strength.color} transition-all duration-300`}
            style={{ width: `${(strength.score / 4) * 100}%` }}
          />
        </div>
        <span className="text-sm font-medium text-gray-700">{strength.label}</span>
      </div>
      <p className="text-xs text-gray-600">
        {password.length < 6 && '• Mínimo 6 caracteres'}
        {password.length >= 6 && !/[A-Z]/.test(password) && '• Adicione letras maiúsculas'}
        {password.length >= 6 && /[A-Z]/.test(password) && !/[0-9]/.test(password) && '• Adicione números'}
        {password.length >= 6 && /[A-Z]/.test(password) && /[0-9]/.test(password) && '• Senha forte!'}
      </p>
    </div>
  );
}
