"use client"

import { Fragment, useState } from "react"
import { Transition } from "@headlessui/react"
import { 
  XMark, 
  BarsThree,
  House,
  ShoppingBag,
  User,
  ShoppingCart,
  GlobeEurope,
  InformationCircle,
  MagnifyingGlass
} from "@medusajs/icons"
import { Text, clx, useToggleState, Button } from "@medusajs/ui"
import { getStoreName } from "@lib/config/brand"

import CountrySelect from "../country-select"
import Modal from "@modules/common/components/modal"
import { HttpTypes } from "@medusajs/types"

const SideMenuItems = [
  {
    name: "Home",
    href: "/",
    icon: House,
    description: "Go to homepage"
  },
  {
    name: "Store",
    href: "/store",
    icon: ShoppingBag,
    description: "Browse products"
  },
  {
    name: "Search",
    href: "/store",
    icon: MagnifyingGlass,
    description: "Search products",
    isSearch: true
  },
  {
    name: "About Us",
    href: "/about",
    icon: InformationCircle,
    description: "Learn about our company"
  },
  {
    name: "Account",
    href: "/account",
    icon: User,
    description: "Manage your account"
  },
  {
    name: "Cart",
    href: "/cart",
    icon: ShoppingCart,
    description: "View your cart"
  },
]

const SIDE_MENU_ITEM_CLASSES = "group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-150 mr-2 text-grey-60 dark:text-grey-30 hover:text-grey-80 dark:hover:text-grey-10 hover:bg-grey-10 dark:hover:bg-grey-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-grey-90 border border-transparent hover:border-grey-20 dark:hover:border-grey-70"

const ICON_CLASSES = "w-5 h-5 mr-3 transition-colors duration-150 text-grey-50 dark:text-grey-40 group-hover:text-grey-70 dark:group-hover:text-grey-20 flex-shrink-0"

const renderMenuItem = (
  item: typeof SideMenuItems[0],
  openSearch: () => void,
  closeMenu: () => void
) => {
  const IconComponent = item.icon
  
  if (item.isSearch) {
    return (
      <button
        key={item.name}
        onClick={openSearch}
        data-testid={`${item.name.toLowerCase().replace(' ', '-')}-button`}
        className={clx(SIDE_MENU_ITEM_CLASSES, "w-full text-left")}
      >
        <IconComponent className={ICON_CLASSES} />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">{item.name}</div>
          <div className="text-xs text-grey-50 dark:text-grey-40 group-hover:text-grey-60 dark:group-hover:text-grey-30 truncate">
            {item.description}
          </div>
        </div>
      </button>
    )
  }
  
  return (
    <a
      key={item.name}
      href={item.href}
      onClick={closeMenu}
      data-testid={`${item.name.toLowerCase().replace(' ', '-')}-link`}
      className={SIDE_MENU_ITEM_CLASSES}
    >
      <IconComponent className={ICON_CLASSES} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{item.name}</div>
        <div className="text-xs text-grey-50 dark:text-grey-40 group-hover:text-grey-60 dark:group-hover:text-grey-30 truncate">
          {item.description}
        </div>
      </div>
    </a>
  )
}

const SideMenu = ({ regions }: { regions: HttpTypes.StoreRegion[] | null }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const toggleState = useToggleState()

  const toggleMenu = () => setIsOpen(!isOpen)
  const closeMenu = () => setIsOpen(false)
  const openSearch = () => {
    setIsSearchOpen(true)
    closeMenu()
  }

  const closeSearch = () => {
    setIsSearchOpen(false)
    setSearchQuery("")
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      globalThis.location.href = `/store?q=${encodeURIComponent(searchQuery.trim())}`
    }
    closeSearch()
  }

  const currentYear = new Date().getFullYear()

  return (
    <>
      {/* Menu Button */}
      <button
        onClick={toggleMenu}
        data-testid="nav-menu-button"
        className="relative h-full flex items-center px-3 py-2 transition-all ease-out duration-200 focus:outline-none hover:text-ui-fg-base hover:bg-ui-bg-subtle rounded-md group"
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen}
      >
        <BarsThree className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
        <span className="sr-only">Menu</span>
      </button>

      {/* Backdrop */}
      <Transition
        show={isOpen}
        as={Fragment}
        enter="ease-out duration-200"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="ease-in duration-150"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={closeMenu}
          aria-hidden="true"
        />
      </Transition>

      {/* Side Navigation Panel */}
      <Transition
        show={isOpen}
        as={Fragment}
        enter="transform ease-out duration-200"
        enterFrom="-translate-x-full"
        enterTo="translate-x-0"
        leave="transform ease-in duration-150"
        leaveFrom="translate-x-0"
        leaveTo="-translate-x-full"
      >
        <div className="fixed inset-y-0 left-0 z-50 w-56 xs:w-64 sm:w-72 bg-white dark:bg-grey-90 border-r border-grey-20 dark:border-grey-80 shadow-2xl max-w-[calc(100vw-50px)]">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-grey-20 dark:border-grey-80 bg-grey-5 dark:bg-grey-80/50">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-grey-80 dark:text-grey-10 font-semibold text-sm truncate">{getStoreName()}</h2>
                <p className="text-grey-50 dark:text-grey-40 text-xs">Navigation</p>
              </div>
            </div>
            <button
              onClick={closeMenu}
              data-testid="close-menu-button"
              className="p-2 rounded-md hover:bg-grey-10 dark:hover:bg-grey-70 transition-colors duration-150 text-grey-50 dark:text-grey-40 hover:text-grey-80 dark:hover:text-grey-10 flex-shrink-0"
              aria-label="Close menu"
            >
              <XMark className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Content */}
          <div className="flex flex-col h-full overflow-hidden bg-white dark:bg-grey-90">
            <div className="flex-1 overflow-y-auto py-4">
              {/* Main Navigation */}
              <nav className="px-3 space-y-1">
                <div className="px-3 py-2">
                  <Text className="text-xs font-semibold text-grey-50 dark:text-grey-40 uppercase tracking-wide">
                    Main Menu
                  </Text>
                </div>
                {SideMenuItems.map((item) => renderMenuItem(item, openSearch, closeMenu))}
              </nav>

              {/* Divider */}
              <div className="my-6 mx-6 border-t border-grey-20 dark:border-grey-80" />

              {/* Region Selection */}
              {regions && (
                <div className="px-6 pr-4">
                  <div className="mb-3">
                    <Text className="text-xs font-semibold text-grey-50 dark:text-grey-40 uppercase tracking-wide flex items-center">
                      <GlobeEurope className="w-4 h-4 mr-2" />
                      Region
                    </Text>
                  </div>
                  <CountrySelect
                    toggleState={toggleState}
                    regions={regions}
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-grey-20 dark:border-grey-80 bg-grey-5 dark:bg-grey-80/30 p-4">
              <Text className="text-xs text-grey-50 dark:text-grey-40 text-center">
                {currentYear} {getStoreName()}
              </Text>
              <Text className="text-xs text-grey-50 dark:text-grey-40 text-center mt-1">
                Built with ❤️ using Medusa
              </Text>
            </div>
          </div>
        </div>
      </Transition>

      {/* Search Modal */}
      <Modal
        isOpen={isSearchOpen}
        close={closeSearch}
        size="medium"
        search={true}
        data-testid="side-menu-search-modal"
      >
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-auto mt-20">
          <Modal.Title>
            <span className="text-large-semi">Search Products</span>
          </Modal.Title>
          
          <Modal.Body>
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative mb-6">
                <MagnifyingGlass 
                  className="w-[18px] h-[18px] absolute left-3 top-1/2 transform -translate-y-1/2 text-grey-50 z-10" 
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-3 text-base border border-grey-20 rounded-md bg-grey-5 hover:bg-grey-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-grey-80 placeholder:text-grey-50"
                  autoFocus
                />
              </div>
            </form>
          </Modal.Body>

          <Modal.Footer>
            <Button
              type="button"
              variant="secondary"
              onClick={closeSearch}
              className="mr-2"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleSearch}
              disabled={!searchQuery.trim()}
            >
              Search
            </Button>
          </Modal.Footer>
        </div>
      </Modal>
    </>
  )
}

export default SideMenu
