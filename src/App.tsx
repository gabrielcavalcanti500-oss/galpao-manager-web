import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { useMyProfile } from './lib/profile'
import Layout from './components/Layout'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Pending from './pages/Pending'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Purchases from './pages/Purchases'
import NewPurchase from './pages/NewPurchase'
import PurchaseDetail from './pages/PurchaseDetail'
import Sales from './pages/Sales'
import NewSale from './pages/NewSale'
import SaleDetail from './pages/SaleDetail'
import Suppliers from './pages/Suppliers'
import SupplierDetail from './pages/SupplierDetail'
import Customers from './pages/Customers'
import Materials from './pages/Materials'
import Withdrawals from './pages/Withdrawals'
import Expenses from './pages/Expenses'
import Reports from './pages/Reports'
import Team from './pages/Team'
import Profile from './pages/Profile'
import Approvals from './pages/Approvals'
import More from './pages/More'

export default function App() {
  const { session, company, loading, recovery } = useAuth()
  const { data: profile, isLoading: profileLoading } = useMyProfile()

  if (loading) return <p style={{ padding: 24 }}>Carregando...</p>
  if (recovery && session) return <ResetPassword />
  if (!session) return <Login />
  if (profileLoading) return <p style={{ padding: 24 }}>Carregando...</p>
  if (profile?.status === 'pending' || profile?.status === 'rejected') {
    return <Pending status={profile.status} />
  }
  if (!company) return <Onboarding />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="compras" element={<Purchases />} />
        <Route path="compras/nova" element={<NewPurchase />} />
        <Route path="compras/:id" element={<PurchaseDetail />} />
        <Route path="vendas" element={<Sales />} />
        <Route path="vendas/nova" element={<NewSale />} />
        <Route path="vendas/:id" element={<SaleDetail />} />
        <Route path="fornecedores" element={<Suppliers />} />
        <Route path="fornecedores/:id" element={<SupplierDetail />} />
        <Route path="clientes" element={<Customers />} />
        <Route path="materiais" element={<Materials />} />
        {company.role !== 'operator' && <Route path="retiradas" element={<Withdrawals />} />}
        {company.role !== 'operator' && <Route path="gastos" element={<Expenses />} />}
        {company.role !== 'operator' && <Route path="relatorios" element={<Reports />} />}
        {company.role !== 'operator' && <Route path="equipe" element={<Team />} />}
        <Route path="aprovacoes" element={<Approvals />} />
        <Route path="perfil" element={<Profile />} />
        <Route path="mais" element={<More />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}