# Tailwind CSS Setup Guide

Tailwind CSS has been successfully integrated into the SCADA LINKER Management Frontend.

## Installation

To install Tailwind CSS and its dependencies, run:

```bash
cd frontend
npm install
# or
yarn install
```

This will install:
- `tailwindcss` - The Tailwind CSS framework
- `postcss` - CSS processor
- `autoprefixer` - Automatic vendor prefixing

## Configuration Files

### `tailwind.config.js`
- Configures Tailwind to scan HTML and JSX files
- Defines custom colors matching the dark theme
- Custom colors:
  - `primary` - Main brand color (#198754)
  - `dark.bg` - Background color (#212529)
  - `dark.card` - Card background (#2c3034)
  - `dark.border` - Border color (#495057)
  - `dark.header` - Header background (#343a40)

### `postcss.config.js`
- Configures PostCSS to use Tailwind and Autoprefixer

### `src/index.css`
- Contains Tailwind directives (`@tailwind base/components/utilities`)
- Includes custom CSS using Tailwind's `@layer` directive
- Maintains Bootstrap compatibility classes

## Usage

### Using Tailwind Classes

You can now use Tailwind utility classes in your components:

```jsx
// Example: Button with Tailwind
<button className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors">
  Click me
</button>

// Example: Card with Tailwind
<div className="bg-dark-card border border-dark-border rounded-lg p-6 shadow-lg">
  <h2 className="text-xl font-bold text-gray-100 mb-4">Card Title</h2>
  <p className="text-gray-300">Card content</p>
</div>

// Example: Responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Grid items */}
</div>
```

### Custom Colors

Use the custom colors defined in `tailwind.config.js`:

```jsx
// Background colors
<div className="bg-dark-bg">...</div>
<div className="bg-dark-card">...</div>
<div className="bg-primary">...</div>

// Text colors
<p className="text-gray-100">...</p>
<p className="text-primary">...</p>

// Border colors
<div className="border border-dark-border">...</div>
<div className="border-primary">...</div>
```

### Combining with Bootstrap

You can use Tailwind classes alongside Bootstrap components:

```jsx
import Button from 'react-bootstrap/Button'

// Bootstrap component with Tailwind classes
<Button className="hover:scale-105 transition-transform">
  Bootstrap Button with Tailwind animation
</Button>
```

## Common Tailwind Patterns

### Dark Theme Components

```jsx
// Card
<div className="bg-dark-card border border-dark-border rounded-lg p-6 shadow-lg">
  {/* Content */}
</div>

// Input
<input className="bg-dark-header border border-dark-border text-gray-100 rounded px-4 py-2 focus:border-primary focus:ring-2 focus:ring-primary/25" />

// Button
<button className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors">
  Button
</button>
```

### Layout

```jsx
// Container
<div className="container mx-auto px-4">
  {/* Content */}
</div>

// Flexbox
<div className="flex items-center justify-between">
  {/* Content */}
</div>

// Grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Grid items */}
</div>
```

### Spacing

```jsx
// Padding
<div className="p-4">...</div>        // padding: 1rem
<div className="px-6 py-4">...</div>  // padding-x: 1.5rem, padding-y: 1rem

// Margin
<div className="mt-4 mb-2">...</div>  // margin-top: 1rem, margin-bottom: 0.5rem
```

### Typography

```jsx
<h1 className="text-3xl font-bold text-gray-100">Heading</h1>
<p className="text-gray-300 leading-relaxed">Paragraph text</p>
<span className="text-primary font-semibold">Highlighted text</span>
```

## Development Tips

1. **Use Tailwind IntelliSense**: Install the Tailwind CSS IntelliSense extension in VS Code for autocomplete
2. **Purge Unused Styles**: Tailwind automatically removes unused styles in production builds
3. **Custom Utilities**: Add custom utilities in `tailwind.config.js` if needed
4. **Responsive Design**: Use Tailwind's responsive prefixes (`sm:`, `md:`, `lg:`, `xl:`)

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Tailwind CSS Cheat Sheet](https://nerdcave.com/tailwind-cheat-sheet)
- [Tailwind UI Components](https://tailwindui.com/components)

---

**Note**: Bootstrap is still available and can be used alongside Tailwind CSS. Both frameworks work together seamlessly.

