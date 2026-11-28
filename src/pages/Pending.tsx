import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Clock, Loader2, ShieldX } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

export default function Pending({ status }: { status: 'pending' | 'rejected' }) {
    const { signOut, refreshCompany } = useAuth()
    const qc = useQueryClient()
    const [code, setCode] = useState('')
    const [msg, setMsg] = useState('')
    const [busy, setBusy] = useState(false)

    async function join(e: FormEvent) {
        e.preventDefault()
        setBusy(true)
        setMsg('')
        const { error } = await supabase.rpc('join_company', { p_code: code })
        if (error) {
            setMsg(error.message)
            setBusy(false)
            return
        }
        await qc.invalidateQueries({ queryKey: ['profile'] })
        await refreshCompany()
        setBusy(false)
    }

    async function recheck() {
        setBusy(true)
        await qc.invalidateQueries({ queryKey: ['profile'] })
        setBusy(false)
    }

    const rejected = status === 'rejected'

    return (
        <div className="auth-solo">
            <div className="auth-card">
                <div className={`auth-icon ${rejected ? 'bad' : ''}`}>
                    {rejected ? <ShieldX size={26} /> : <Clock size={26} />}
                </div>
                <div>
                    <h2>{rejected ? 'Cadastro não aprovado' : 'Cadastro em análise'}</h2>
                    <p className="auth-sub">
                        {rejected
                            ? 'Seu cadastro não foi aprovado. Se acha que foi um engano, fale com quem administra o sistema.'
                            : 'Assim que o seu cadastro for aprovado, você poderá criar a sua empresa. Se alguém te convidou, use o código abaixo.'}
                    </p>
                </div>

                {!rejected && (
                    <form onSubmit={join} style={{ display: 'contents' }}>
                        <label className="field">
                            <input placeholder="Código de convite" value={code}
                                onChange={(e) => setCode(e.target.value)} required />
                        </label>
                        {msg && <div className="alert error">{msg}</div>}
                        <button className="btn block" disabled={busy}>
                            {busy && <Loader2 size={18} className="spin" />}
                            Entrar com código
                        </button>
                        <button type="button" className="btn secondary block" onClick={recheck} disabled={busy}>
                            Já fui aprovado, verificar
                        </button>
                    </form>
                )}

                <button type="button" className="auth-link" onClick={signOut}>Sair</button>
            </div>
        </div>
    )
}