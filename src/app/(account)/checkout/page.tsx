import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { CheckoutClient } from "@/components/account/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cartItems = await getUserCart(user.id);

  return (
    <CheckoutClient
      initialItems={cartItems}
      defaultName={user.name ?? ""}
    />
  );
}
