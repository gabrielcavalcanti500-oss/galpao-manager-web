import {
    ChartColumn, Handshake, House, Package, PackageMinus,
    ShoppingCart, Tag, Truck, Users, Wallet, CircleUser, UserCheck,
    type LucideIcon,
} from 'lucide-react'

export type NavItem = {
    to: string
    label: string
    shortLabel?: string
    icon: LucideIcon
    group: string
    desc?: string
    adminOnly?: boolean
    platformOnly?: boolean
}

export const NAV: NavItem[] = [
    { to: '/', label: 'Início', icon: House, group: 'Operação' },
    { to: '/compras', label: 'Compras', icon: ShoppingCart, group: 'Operação', desc: 'Material que entra' },
    { to: '/vendas', label: 'Vendas', icon: Tag, group: 'Operação', desc: 'Material que sai' },
    { to: '/materiais', label: 'Materiais e estoque', shortLabel: 'Estoque', icon: Package, group: 'Estoque', desc: 'Cadastro e saldo' },
    { to: '/retiradas', label: 'Retiradas', icon: PackageMinus, group: 'Estoque', desc: 'Perdas e ajustes', adminOnly: true },
    { to: '/fornecedores', label: 'Fornecedores', icon: Truck, group: 'Cadastros', desc: 'Quem vende para você' },
    { to: '/clientes', label: 'Clientes', icon: Handshake, group: 'Cadastros', desc: 'Quem compra de você' },
    { to: '/gastos', label: 'Gastos', icon: Wallet, group: 'Financeiro', desc: 'Luz, frete, salários...', adminOnly: true },
    { to: '/relatorios', label: 'Relatórios', icon: ChartColumn, group: 'Financeiro', desc: 'Por período, com WhatsApp', adminOnly: true },
    { to: '/equipe', label: 'Equipe', icon: Users, group: 'Administração', desc: 'Convites e permissões', adminOnly: true },
    { to: '/aprovacoes', label: 'Aprovações', icon: UserCheck, group: 'Administração', desc: 'Novos cadastros', platformOnly: true },
    { to: '/perfil', label: 'Meu perfil', icon: CircleUser, group: 'Conta', desc: 'Nome, senha e segurança' },
]

// atalhos fixos da barra de baixo no celular
export const TABS = ['/', '/compras', '/vendas', '/materiais']

export const visibleNav = (role: string, platform = false) =>
    NAV.filter((i) => (!i.adminOnly || role !== 'operator') && (!i.platformOnly || platform))

export const ROLE_LABEL: Record<string, string> = {
    owner: 'Dono',
    admin: 'Administrador',
    operator: 'Operador',
}