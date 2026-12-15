// Resolución del cliente de facturación para un usuario.
// Un cliente solo se reutiliza si ya está marcado con el userId de quien paga.
// Nunca se busca ni se adopta un cliente por email: el email de la cuenta no
// demuestra que la persona sea la dueña de ese cliente de facturación.

type CustomerLike = { id: string };

export interface CustomerApi {
  search(params: { query: string; limit: number }): Promise<{ data: CustomerLike[] }>;
  create(params: { email?: string; metadata: { userId: string } }): Promise<CustomerLike>;
}

export async function resolveOrCreateCustomer(
  customers: CustomerApi,
  options: { email?: string; userId: string },
): Promise<string> {
  if (!/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  const found = await customers.search({
    query: `metadata['userId']:'${options.userId}'`,
    limit: 1,
  });
  if (found.data.length) return found.data[0].id;

  const created = await customers.create({
    ...(options.email && { email: options.email }),
    metadata: { userId: options.userId },
  });
  return created.id;
}
