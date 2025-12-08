import { Suspense } from "react"

import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"
import HeaderSearch from "@modules/layout/components/header-search"
import User from "@modules/common/icons/user"
import CartIcon from "@modules/common/icons/cart-icon"
import { getStoreName } from "@lib/config/brand"

export default async function Nav() {
  const regions = await listRegions().then((regions: StoreRegion[]) => regions)
  const storeName = "Airtajal";
  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative h-16 mx-auto border-b duration-200 bg-white border-ui-border-base">
        <nav className="content-container txt-xsmall-plus text-ui-fg-subtle flex items-center justify-between w-full h-full text-small-regular">
          <div className="flex-1 basis-0 h-full flex items-center">
            <div className="h-full">
              <SideMenu regions={regions} />
            </div>
          </div>

          <div className="flex items-center h-full gap-x-6">
            <LocalizedClientLink
              href="/"
              className="txt-compact-xlarge-plus hover:text-ui-fg-base uppercase font-bold"
              data-testid="nav-store-link"
            >
              {getStoreName()}
            </LocalizedClientLink>
            <HeaderSearch />
          </div>

          <div className="flex items-center gap-x-6 h-full flex-1 basis-0 justify-end">
            <div className="hidden small:flex items-center gap-x-6 h-full">
              <LocalizedClientLink
                className="hover:text-ui-fg-base flex items-center gap-2 transition-colors"
                href="/account"
                data-testid="nav-account-link"
              >
                <User size="18" />
                <span>Account</span>
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:text-ui-fg-base flex items-center gap-2"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  <CartIcon count={0} size={24} className="text-gray-700 hover:text-orange-600 transition-colors" />
                  <span className="hidden sm:inline">Cart</span>
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
