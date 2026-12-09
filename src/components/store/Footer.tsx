import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border-warm bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/images/indiamart-logo.png"
                alt="IndiaMart Logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-contain"
              />
              <span className="text-base font-bold text-ink">
                India<span className="text-brand">Mart</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-ink-muted">
              Curated electronics, fashion, footwear, and everyday essentials with
              reliable Cash on Delivery across India.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Shop
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/products" className="hover:text-brand">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-brand">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics" className="hover:text-brand">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics/mobile" className="hover:text-brand">
                  Mobile &amp; Accessories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/cart" className="hover:text-brand">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-brand">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-brand">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Information
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/about" className="hover:text-brand">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand">
                  Terms &amp; Return Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border-warm/60 pt-6 text-xs text-ink-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} IndiaMart Store. All rights reserved.</p>
          <p>Free shipping on orders above ₹1,500 • 7-day easy returns • Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
