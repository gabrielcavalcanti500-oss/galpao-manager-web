import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useMyProfile } from '../lib/profile'
import { ROLE_LABEL } from '../lib/nav'
import { friendlyAuthError, isStrongPassword, WEAK_PASSWORD_MESSAGE } from '../lib/authMessages'

export default function Profile() {
    const { company, session } = useAuth()
    const { data: profile } = useMyProfile()
    const qc = useQueryClient()
    const userId = session!.user.id

    const [name, setName] = useState<string | null>(null)
    const [nameMsg, setNameMsg] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null)

    const shownName = name ?? profile?.full_name ?? ''

    async function saveName(e: FormEvent) {
        e.preventDefault()
        setNameMsg('')
        const { error } = await supabase
            .from('profiles')
            .update({ full_name: shownName.trim() })
            .eq('id', userId)
        if (error) return setNameMsg(error.message)
        await qc.invalidateQueries({ queryKey: ['profile'] })
        setName(null)
        setNameMsg('Nome atualizado.')
    }

    async function savePassword(e: FormEvent) {
        e.preventDefault()
        setPassMsg(null)
        if (!isStrongPassword(password)) return setPassMsg({ ok: false, text: WEAK_PASSWORD_MESSAGE })
        if (password !== confirm) return setPassMsg({ ok: false, text: 'As senhas não conferem.' })
        const { error } = await supabase.auth.updateUser({ password })
        if (error) return setPassMsg({ ok: false, text: friendlyAuthError(error.message) })
        setPassword('')
        setConfirm('')
        setPassMsg({ ok: true, text: 'Senha alterada.' })
    }

    async function signOutEverywhere() {
        if (window.confirm('Sair da conta em todos os aparelhos, inclusive neste?')) {
            await supabase.auth.signOut({ scope: 'global' })
        }
    }

    return (
        <>
            <div className="panel">
                <h2>Meu perfil</h2>
                <p><small>{session?.user.email} · {company ? ROLE_LABEL[company.role] : ''} · {company?.name}</small></p>
                <form onSubmit={saveName}>
                    <div className="form-grid">
                        <input placeholder="Seu nome" value={shownName} onChange={(e) => setName(e.target.value)} required />
                        <button>Salvar nome</button>
                    </div>
                    {nameMsg && <p><small>{nameMsg}</small></p>}
                </form>
            </div>

            <div className="panel">
                <h3>Trocar senha</h3>
                <form onSubmit={savePassword}>
                    <div className="form-grid">
                        <input type="password" placeholder="Nova senha" value={password} autoComplete="new-password"
                            onChange={(e) => setPassword(e.target.value)} required />
                        <input type="password" placeholder="Repita a nova senha" value={confirm} autoComplete="new-password"
                            onChange={(e) => setConfirm(e.target.value)} required />
                        <button>Alterar senha</button>
                    </div>
                    {passMsg && <p className={passMsg.ok ? '' : 'msg'}><small>{passMsg.text}</small></p>}
                </form>
            </div>

            <div className="panel">
                <h3>Segurança</h3>
                <p><small>Se perdeu o celular ou entrou em um aparelho que não é seu, saia de todos de uma vez.</small></p>
                <button className="btn danger" onClick={signOutEverywhere}>Sair de todos os aparelhos</button>
            </div>
        </>
    )
}