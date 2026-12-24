# Extractable components

## AppSidebar
- Source: `src/layout/AppSidebar.tsx`
- Category: layout
- Description: Collapsible left navigation (Dashboard, Products, Category, Orders, Drivers, Live Deliveries, Driver Tracking, Driver Payments, Claims, Suppliers, Users)
- Extractable props: activePath (string, default: "/live-deliveries")
- Hardcoded: logo, nav labels, icons, all CSS

## AppHeader
- Source: `src/layout/AppHeader.tsx`
- Category: layout
- Description: Sticky top bar with sidebar toggle, search, theme toggle, notifications, user dropdown
- Extractable props: none
- Hardcoded: everything
