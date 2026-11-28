import { useQuery } from '@tanstack/react-query'
import { supabase } from './supabase'
import { useAuth } from './auth'

export type Profile = {
    full_name: string | null
    status: 'pending' | 'approved' | 'rejected'
}

export function useMyProfile() {
    const { session } = useAuth()
    const userId = session?.user.id
    return useQuery({
        queryKey: ['profile', userId],
        enabled: !!userId,
        queryFn: async () => {
            const { data } = await supabase
                .from('profiles')
                .select('full_name, status')
                .eq('id', userId!)
                .maybeSingle()
            return data as Profile | null
        },
    })
}

export function useIsPlatformAdmin() {
    const { session } = useAuth()
    const userId = session?.user.id
    return useQuery({
        queryKey: ['platform-admin', userId],
        enabled: !!userId,
        queryFn: async () => {
            const { data, error } = await supabase.rpc('is_platform_admin')
            if (error) throw error
            return data as boolean
        },
    })
}

export function displayName(
    fullName: string | null | undefined,
    email: string | null | undefined,
) {
    const raw = (fullName ?? email ?? '').trim()
    const base = raw.includes('@') ? raw.split('@')[0] : raw
    return base || 'Você'
}

export function firstName(name: string) {
    const first = name.split(/[\s._-]+/)[0] || name
    return first.charAt(0).toUpperCase() + first.slice(1)
}