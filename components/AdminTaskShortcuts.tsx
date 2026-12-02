import Link from 'next/link';
import { Package, ShoppingBag, Users, MessagesSquare, Tags, ChartNoAxesCombined, ChevronRight } from 'lucide-react';

const tasks = [
  { href: '/admin/pedidos', label: 'Ver pedidos', icon: ShoppingBag },
  { href: '/admin/produtos', label: 'Gerenciar produtos', icon: Package },
  { href: '/admin/clientes', label: 'Clientes e benefícios', icon: Users },
  { href: '/admin/suporte', label: 'Responder atendimentos', icon: MessagesSquare },
  { href: '/admin/precos', label: 'Ajustar preços', icon: Tags },
  { href: '/admin/relatorios', label: 'Relatórios de vendas', icon: ChartNoAxesCombined },
];

export default function AdminTaskShortcuts() {
  return <section className="admin-task-shortcuts md:hidden" aria-labelledby="admin-tasks-title">
    <h2 id="admin-tasks-title">O que você precisa fazer?</h2>
    <div>{tasks.map(({ href, label, icon: Icon }) => <Link href={href} key={href}><Icon size={21} aria-hidden="true" /><span>{label}</span><ChevronRight size={15} aria-hidden="true" /></Link>)}</div>
  </section>;
}
