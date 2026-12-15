import { describe, expect, it, vi } from "vitest";
import { resolveOrCreateCustomer } from "../../supabase/functions/create-checkout/customer";

describe("cliente de facturación en el checkout", () => {
  it("reutiliza el cliente que ya pertenece al usuario", async () => {
    const api = {
      search: vi.fn().mockResolvedValue({ data: [{ id: "cus_mio" }] }),
      create: vi.fn(),
    };
    await expect(resolveOrCreateCustomer(api, { email: "a@b.com", userId: "user-1" })).resolves.toBe("cus_mio");
    expect(api.create).not.toHaveBeenCalled();
  });

  it("nunca adopta el cliente de otra persona por coincidir el email: crea uno nuevo", async () => {
    const api = {
      search: vi.fn().mockResolvedValue({ data: [] }),
      create: vi.fn().mockResolvedValue({ id: "cus_nuevo" }),
    };
    await expect(resolveOrCreateCustomer(api, { email: "victima@b.com", userId: "user-2" })).resolves.toBe("cus_nuevo");
    expect(api.search).toHaveBeenCalledTimes(1);
    expect(api.search.mock.calls[0][0].query).toBe("metadata['userId']:'user-2'");
    expect(api.create).toHaveBeenCalledWith({ email: "victima@b.com", metadata: { userId: "user-2" } });
  });
});
