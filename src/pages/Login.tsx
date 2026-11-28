import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowLeft, ChartColumn, Eye, EyeOff, Loader2, Lock, Mail, Package, User, Wallet,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { friendlyAuthError, isStrongPassword, WEAK_PASSWORD_MESSAGE } from '../lib/authMessages'

type Mode = 'login' | 'signup' | 'forgot'
type Msg = { type: 'error' | 'ok'; text: string } | null

const TITLES: Record<Mode, { title: string; sub: string; button: string }> = {
  login: { title: 'Bem-vindo de volta', sub: 'Entre para acompanhar o seu galpão.', button: 'Entrar' },
  signup: { title: 'Criar sua conta', sub: 'Leva menos de um minuto.', button: 'Criar conta' },
  forgot: { title: 'Recuperar senha', sub: 'Enviaremos um link para criar uma nova senha.', button: 'Enviar link' },
}

export default function Login() {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  function go(next: Mode) {
    setMode(next)
    setMsg(null)
    setPassword('')
    setConfirm('')
    setShow(false)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setMsg(null)

    if (mode === 'signup') {
      if (!isStrongPassword(password)) return setMsg({ type: 'error', text: WEAK_PASSWORD_MESSAGE })
      if (password !== confirm) return setMsg({ type: 'error', text: 'As senhas não conferem.' })
    }
    if (mode === 'forgot' && cooldown > 0) return

    setBusy(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) setMsg({ type: 'error', text: friendlyAuthError(error.message) })
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin },
        })
        if (error) {
          setMsg({ type: 'error', text: friendlyAuthError(error.message) })
        } else if (data.user?.identities && data.user.identities.length === 0) {
          setMsg({ type: 'error', text: 'Este e-mail já tem cadastro. Entre ou recupere a senha.' })
        } else if (!data.session) {
          setMsg({ type: 'ok', text: 'Cadastro criado! Confirme seu e-mail para entrar.' })
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin,
        })
        if (error) {
          setMsg({ type: 'error', text: friendlyAuthError(error.message) })
        } else {
          setMsg({
            type: 'ok',
            text: 'Se esse e-mail tiver cadastro, enviamos um link para criar uma nova senha. Olhe também a caixa de spam.',
          })
          setCooldown(60)
        }
      }
    } finally {
      setBusy(false)
    }
  }

  const t = TITLES[mode]

  return (
    <div className="auth">
      <aside className="auth-hero">
        <div className="auth-hero-inner">
          <img className="logo" src="/icons/icon-192.png" alt="" />
          <h1>Controle total do seu galpão</h1>
          <p>Compras, vendas, estoque e caixa num só lugar, no celular ou no computador.</p>
          <ul>
            <li><span><Package size={20} /></span>Estoque sempre atualizado</li>
            <li><span><Wallet size={20} /></span>Caixa e lucro estimado</li>
            <li><span><ChartColumn size={20} /></span>Relatório pronto para o WhatsApp</li>
          </ul>
        </div>
      </aside>

      <main className="auth-panel">
        <form className="auth-card" onSubmit={submit}>
          {mode !== 'forgot' && (
            <div className="switch">
              <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => go('login')}>
                Entrar
              </button>
              <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => go('signup')}>
                Criar conta
              </button>
            </div>
          )}

          <div>
            <h2>{t.title}</h2>
            <p className="auth-sub">{t.sub}</p>
          </div>

          {mode === 'signup' && (
            <label className="field">
              <User size={18} />
              <input placeholder="Seu nome" value={name} autoComplete="name"
                onChange={(e) => setName(e.target.value)} required />
            </label>
          )}

          <label className="field">
            <Mail size={18} />
            <input type="email" placeholder="E-mail" value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} required />
          </label>

          {mode !== 'forgot' && (
            <label className="field">
              <Lock size={18} />
              <input type={show ? 'text' : 'password'} placeholder="Senha" value={password}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="eye" onClick={() => setShow(!show)}
                aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>
          )}

          {mode === 'signup' && (
            <>
              <label className="field">
                <Lock size={18} />
                <input type={show ? 'text' : 'password'} placeholder="Repita a senha" value={confirm}
                  autoComplete="new-password" onChange={(e) => setConfirm(e.target.value)} required />
              </label>
              <p className="auth-note">Mínimo de 8 caracteres, com letras e números.</p>
            </>
          )}

          {mode === 'login' && (
            <button type="button" className="auth-link" style={{ alignSelf: 'flex-end' }}
              onClick={() => go('forgot')}>
              Esqueci minha senha
            </button>
          )}

          {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

          <button className="btn block" disabled={busy || (mode === 'forgot' && cooldown > 0)}>
            {busy && <Loader2 size={18} className="spin" />}
            {mode === 'forgot' && cooldown > 0 ? `Aguarde ${cooldown}s` : t.button}
          </button>

          {mode === 'signup' && (
            <p className="auth-note">O acesso de contas novas pode depender de aprovação.</p>
          )}

          {mode === 'forgot' && (
            <button type="button" className="auth-link" onClick={() => go('login')}>
              <ArrowLeft size={16} style={{ verticalAlign: '-3px' }} /> Voltar para o login
            </button>
          )}
        </form>
      </main>
    </div>
  )
}