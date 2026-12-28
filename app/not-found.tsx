import Link from "next/link";
import { BANNER_STYLES } from "./lib/bannerStyles";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center bg-[#fcf9f8] py-16 sm:py-24">
      <div className={`${BANNER_STYLES.container} text-center`}>
        <div className="mx-auto max-w-xl space-y-5">
          <span className={BANNER_STYLES.eyebrow}>Error 404</span>

          <h1 className={BANNER_STYLES.title}>
            Page not found
          </h1>

          <p className={BANNER_STYLES.description}>
            The page you&apos;re looking for may have moved or no longer exists.
            Head back home or browse our latest collection.
          </p>

          <div className={`${BANNER_STYLES.buttonGroup} justify-center pt-2`}>
            <Link href="/" className={BANNER_STYLES.buttonPrimary}>
              Back to Home
            </Link>
            <Link href="/shop" className={BANNER_STYLES.buttonSecondary}>
              Browse Shop
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
