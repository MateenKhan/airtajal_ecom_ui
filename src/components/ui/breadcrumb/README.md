# Breadcrumb Component System

A comprehensive breadcrumb navigation system for the Medusa storefront, using Tailwind CSS variables
and following modern UX practices.

## Components

### `Breadcrumb`

The core breadcrumb component that renders the navigation trail.

**Props:**

- `items: BreadcrumbItem[]` - Array of breadcrumb items to display
- `className?: string` - Additional CSS classes
- `showHome?: boolean` - Whether to show the home link (default: true)
- `separator?: React.ReactNode` - Custom separator between items

**BreadcrumbItem interface:**

```typescript
interface BreadcrumbItem {
  title: string
  href?: string
  isCurrentPage?: boolean
}
```

### `BreadcrumbWrapper`

A smart wrapper component that automatically generates breadcrumbs based on context.

**Props:**

- `className?: string` - Additional CSS classes
- `showHome?: boolean` - Whether to show the home link (default: true)
- `customItems?: BreadcrumbItem[]` - Override automatic breadcrumb generation
- `product?: ProductData` - Product information for product pages
- `category?: CategoryData` - Category information for category pages
- `collection?: CollectionData` - Collection information for collection pages

### `useBreadcrumb` Hook

A custom hook that generates breadcrumb data based on the current route and context.

## Usage Examples

### Basic Usage with Custom Items

```tsx
import { BreadcrumbWrapper } from "@components/ui/breadcrumb"

<BreadcrumbWrapper
  customItems={[
    { title: "Products", href: "/products" },
    { title: "Electronics", href: "/products/electronics" },
    { title: "Laptop", isCurrentPage: true }
  ]}
/>
```

### Product Page

```tsx
<BreadcrumbWrapper
  product={{
    title: "MacBook Pro",
    handle: "macbook-pro",
    categories: [{
      name: "Electronics",
      handle: "electronics",
      parent_category: {
        name: "Technology",
        handle: "technology"
      }
    }]
  }}
/>
```

### Category Page

```tsx
<BreadcrumbWrapper
  category={{
    name: "Laptops",
    handle: "laptops",
    parent_category: {
      name: "Electronics",
      handle: "electronics"
    }
  }}
/>
```

### Collection Page

```tsx
<BreadcrumbWrapper
  collection={{
    title: "Summer Collection",
    handle: "summer-collection"
  }}
/>
```

## Features

- **Automatic breadcrumb generation** based on current route and context
- **Hierarchical category support** with parent-child relationships
- **Responsive design** using Tailwind CSS
- **Accessibility compliant** with proper ARIA labels
- **Customizable styling** with Tailwind CSS variables
- **Home icon integration** with optional display
- **Custom separators** support
- **TypeScript support** with full type safety

## Styling

The component uses Medusa's Tailwind CSS design system with the following variables:

- `text-ui-fg-subtle` - Default text color for breadcrumb items
- `text-ui-fg-base` - Active/current page text color
- `text-ui-fg-muted` - Separator color
- `hover:text-ui-fg-base` - Hover state color
- `transition-colors duration-200` - Smooth color transitions

## Accessibility

- Uses semantic `<nav>` and `<ol>` elements
- Includes `aria-label="Breadcrumb"` for screen readers
- Current page items have `aria-current="page"`
- Proper keyboard navigation support
- Focus indicators for interactive elements

## Integration

The breadcrumb system is automatically integrated into:

- Product pages (`/products/[handle]`)
- Category pages (`/categories/[...category]`)
- Collection pages (`/collections/[handle]`)
- Store page (`/store`)
- Account pages (`/account`)
- Cart page (`/cart`)

## Customization

You can customize the appearance by:

1. **Adding custom CSS classes:**

```tsx
<BreadcrumbWrapper className="bg-gray-50 border-b" />
```

2. **Using custom separators:**

```tsx
<Breadcrumb
  items={items}
  separator={<span className="mx-2">|</span>}
/>
```

3. **Hiding the home link:**

```tsx
<BreadcrumbWrapper showHome={false} />
```

## Technical Details

- Uses `usePathname` and `useParams` from Next.js for route detection
- Integrates with `LocalizedClientLink` for country code persistence
- Memoized for performance with `useMemo`
- Supports dynamic route generation
- Handles complex category hierarchies
- Graceful fallbacks for missing data