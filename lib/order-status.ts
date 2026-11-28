export function isOpenPayment(status: string) {
  return ['pending', 'aguardando_pagamento', 'in_process', 'authorized', 'falha_pagamento', 'pagamento_recusado'].includes(status);
}

export function getOrderStatus(status: string, paymentStatus?: string | null) {
  const needsReview = paymentStatus !== undefined && paymentStatus !== 'approved' && ['preparando', 'enviado', 'entregue'].includes(status);
  const labels: Record<string, string> = {
    pending: 'Aguardando pagamento', preparando: 'Preparando', enviado: 'Em rota',
    entregue: 'Entregue', pagamento_recusado: 'Pagamento recusado',
    revisao_pagamento: 'Pagamento em revisão', revisao_estoque: 'Estoque em revisão',
    cancelado: 'Cancelado', cancelled: 'Cancelado', reembolsado: 'Reembolsado',
  };
  return {
    label: needsReview ? 'Pagamento em conferência' : labels[status] ?? ({ reserva_expirada: 'Prazo de pagamento encerrado', aguardando_pagamento: 'Aguardando pagamento', falha_pagamento: 'Pagamento não concluído', in_process: 'Pagamento em análise' } as Record<string, string>)[status] ?? 'Em acompanhamento',
    paid: paymentStatus === 'approved' && ['preparando', 'enviado', 'entregue'].includes(status),
    stage: needsReview ? 0 : status === 'entregue' ? 3 : status === 'enviado' ? 2 : status === 'preparando' ? 1 : 0,
  };
}
