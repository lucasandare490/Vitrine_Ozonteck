import BackButton from '@/components/BackButton';
import CustomerBenefitControl from '@/components/CustomerBenefitControl';
import AdminPricing from '@/components/AdminPricing';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <BackButton fallback="/admin/clientes" className="action-link">Voltar aos clientes</BackButton>
      <h1 className="text-2xl font-bold">Benefício e preços do cliente</h1>
      <CustomerBenefitControl key={`benefit-${id}`} userId={id} detailed />
      <AdminPricing key={`prices-${id}`} userId={id} />
    </div>
  );
}
