import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, KeyRound, Loader2, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { friendlyAuthError, isStrongPassword, WEAK_PASSWORD_MESSAGE } from '../lib/authMessages'

export default function ResetPassword() {
    const { clearRecovery, signOut } = useAuth()
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [msg, setMsg] = useState('')
    const [busy, setBusy] = useState(false)

    async function submit(e: FormEvent) {
        e.preventDefault()
        setMsg('')
        if (!isStrongPassword(password)) return setMsg(WEAK_PASSWORD_MESSAGE)
        if (password !== confirm) return setMsg('As senhas não conferem.')

        setBusy(true)
        const { error } = await supabase.auth.updateUser({ password })
        setBusy(false)
        if (error) return setMsg(friendlyAuthError(error.message))
        clearRecovery()
    }

    async function cancel() {
        clearRecovery()
        await signOut()
    }

    return (
        <div className="auth-solo">
            <form className="auth-card" onSubmit={submit}>
                <div className="auth-icon"><KeyRound size={26} /></div>
                <div>
                    <h2>Criar nova senha</h2>
                    <p className="auth-sub">Escolha uma senha nova para a sua conta.</p>
                </div>

                <label className="field">
                    <Lock size={18} />
                    <input type={show ? 'text' : 'password'} placeholder="Nova senha" value={password}
                        autoComplete="new-password" onChange={(e) => setPassword(e.target.value)} required />
                    <button type="button" className="eye" onClick={() => setShow(!show)}
                        aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}>
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </label>
                <label className="field">
                    <Lock size={18} />
                    <input type={show ? 'text' : 'password'} placeholder="Repita a nova senha" value={confirm}
                        autoComplete="new-password" onChange={(e) => setConfirm(e.target.value)} required />
                </label>
                <p className="auth-note">Mínimo de 8 caracteres, com letras e números.</p>

                {msg && <div className="alert error">{msg}</div>}

                <button className="btn block" disabled={busy}>
                    {busy && <Loader2 size={18} className="spin" />}
                    Salvar nova senha
                </button>
                <button type="button" className="auth-link" onClick={cancel}>Cancelar e sair</button>
            </form>
        </div>
    )
}