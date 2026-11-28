// Traduz os erros mais comuns do Supabase Auth para mensagens claras
export function friendlyAuthError(message: string) {
    const m = message.toLowerCase()
    if (m.includes('invalid login')) return 'E-mail ou senha incorretos.'
    if (m.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar.'
    if (m.includes('already registered') || m.includes('already been registered')) {
        return 'Este e-mail já tem cadastro. Entre ou recupere a senha.'
    }
    if (m.includes('rate limit') || m.includes('too many')) {
        return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
    }
    if (m.includes('password should be') || m.includes('weak')) {
        return 'Senha fraca. Use pelo menos 8 caracteres, com letras e números.'
    }
    if (m.includes('same password') || m.includes('different from the old')) {
        return 'A nova senha precisa ser diferente da atual.'
    }
    if (m.includes('failed to fetch') || m.includes('network')) {
        return 'Sem conexão. Verifique sua internet.'
    }
    return message
}

export const isStrongPassword = (p: string) =>
    p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p)

export const WEAK_PASSWORD_MESSAGE =
    'Use uma senha com pelo menos 8 caracteres, com letras e números.'