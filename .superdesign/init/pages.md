# Page dependency trees

Candidate `--context-file` sets per page (local imports traced recursively). Apply the payload budget before passing.

## /dashboard
Entry: `src/app/(admin)/dashboard/page.tsx`
Dependencies:
- src/app/(admin)/dashboard/page.tsx
  - src/components/ecommerce/EcommerceMetrics.tsx
    - src/components/ui/badge/Badge.tsx
    - src/icons/index.tsx
  - src/components/ecommerce/RecentOrders.tsx
  - src/lib/api.ts

## /drivers
Entry: `src/app/(admin)/drivers/DriversPage.tsx`
Dependencies:
- src/app/(admin)/drivers/DriversPage.tsx
  - src/lib/api.ts
  - src/components/drivers/DriversTable.tsx
  - src/components/drivers/AddDriverModal.tsx
    - src/components/form/input/InputField.tsx
    - src/components/ui/button/Button.tsx
    - src/components/ui/modal/index.tsx
  - src/components/drivers/DriverEditModal.tsx
  - src/components/drivers/DeleteDrivermodal.tsx

## /driver-payments
Entry: `src/app/(admin)/driver-payments/DriverPaymentsPage.tsx`
Dependencies:
- src/app/(admin)/driver-payments/DriverPaymentsPage.tsx
  - src/lib/api.ts
  - src/components/driver-pay/DriverPayModal.tsx
    - src/components/ui/modal/index.tsx
    - src/components/driver-pay/types.ts

## /driver-tracking
Entry: `src/app/(admin)/driver-tracking/DriverTrackingPage.tsx`
Dependencies:
- src/app/(admin)/driver-tracking/DriverTrackingPage.tsx
  - src/lib/api.ts
  - src/components/drivers/DriverMap.tsx

## /live-deliveries
Entry: `src/app/(admin)/live-deliveries/LiveDeliveriesPage.tsx`
Dependencies:
- src/app/(admin)/live-deliveries/LiveDeliveriesPage.tsx
  - src/lib/api.ts
  - src/components/deliveries/types.ts

## /orders
Entry: `src/app/(admin)/orders/OrderPage.tsx`
Dependencies:
- src/app/(admin)/orders/OrderPage.tsx
  - src/lib/api.ts
  - src/components/orders/OrdersTable.tsx
  - src/components/orders/AssignOrderDriverModal.tsx
    - src/components/ui/button/Button.tsx
    - src/components/ui/modal/index.tsx
  - src/components/orders/UpdateOrderStatusModal.tsx

## /suppliers
Entry: `src/app/(admin)/suppliers/SuppliersPage.tsx`
Dependencies:
- src/app/(admin)/suppliers/SuppliersPage.tsx
  - src/lib/api.ts
  - src/components/suppliers/SupplierTable.tsx
  - src/components/suppliers/AddSupplier.tsx
    - src/components/form/input/InputField.tsx
    - src/components/ui/button/Button.tsx
    - src/components/ui/modal/index.tsx
    - src/components/suppliers/SupplierLocationField.tsx
  - src/components/suppliers/EditSupplierModal.tsx
  - src/components/suppliers/DeleteSupplierModal.tsx

## /products
Entry: `src/app/(admin)/products/ProductsPage.tsx`
Dependencies:
- src/app/(admin)/products/ProductsPage.tsx
  - src/lib/api.ts
  - src/components/products/ProductsTable.tsx
  - src/components/products/AddProductModal.tsx
    - src/components/form/input/InputField.tsx
    - src/components/ui/button/Button.tsx
    - src/components/ui/modal/index.tsx
    - src/components/form/input/FileInput.tsx
  - src/components/products/EditProduct.tsx
  - src/components/products/DeleteProductModal.tsx
