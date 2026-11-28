import { Navigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useIsPlatformAdmin } from '../lib/profile'
import { dateTime } from '../lib/format'

type Pending = { id: string; full_name: string | null; email: string; created_at: string }

export default function Approvals() {
    const qc = useQueryClient()
    const { data: isPlatform, isLoading: checking } = useIsPlatformAdmin()

    const { data: rows = [], isLoading, error } = useQuery({
        queryKey: ['approvals'],
        enabled: !!isPlatform,
        queryFn: async () => {
            const { data, error } = await supabase.rpc('list_pending_users')
            if (error) throw error
            return data as Pending[]
        },
    })

    const review = useMutation({
        mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
            const { error } = await supabase.rpc('review_user', { p_user_id: id, p_approve: approve })
            if (error) throw error
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['approvals'] }),
    })

    if (checking) return <p>Carregando...</p>
    if (!isPlatform) return <Navigate to="/" replace />

    function askReject(p: Pending) {
        if (window.confirm(`Recusar o cadastro de ${p.email}?`)) review.mutate({ id: p.id, approve: false })
    }

    return (
        <div className="panel">
            <h2>Aprovações de cadastro</h2>
            <p><small>Pessoas que criaram conta e aguardam liberação para criar a própria empresa.</small></p>

            {error && <p className="msg">{(error as { message?: string }).message}</p>}
            {review.error && <p className="msg">{(review.error as { message?: string }).message}</p>}

            {isLoading ? <p>Carregando...</p> : rows.length === 0 ? (
                <p>Nenhum cadastro aguardando aprovação.</p>
            ) : (
                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Nome</th><th>E-mail</th><th>Cadastrou em</th><th></th></tr></thead>
                        <tbody>
                            {rows.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.full_name ?? '—'}</td>
                                    <td>{p.email}</td>
                                    <td>{dateTime(p.created_at)}</td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn small" disabled={review.isPending}
                                                onClick={() => review.mutate({ id: p.id, approve: true })}>Aprovar</button>
                                            <button className="btn danger small" disabled={review.isPending}
                                                onClick={() => askReject(p)}>Recusar</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}