# Routes (Next.js App Router)

All `(admin)` routes render inside `src/app/(admin)/layout.tsx` (auth check + sidebar + header). `(full-width-pages)` routes (signin etc.) have no shell.

- `/category` -> `src/app/(admin)/category/page.tsx`
- `/claims` -> `src/app/(admin)/claims/page.tsx`
- `/dashboard` -> `src/app/(admin)/dashboard/page.tsx`
- `/driver-payments` -> `src/app/(admin)/driver-payments/page.tsx`
- `/driver-tracking` -> `src/app/(admin)/driver-tracking/page.tsx`
- `/drivers` -> `src/app/(admin)/drivers/page.tsx`
- `/live-deliveries` -> `src/app/(admin)/live-deliveries/page.tsx`
- `/orders` -> `src/app/(admin)/orders/page.tsx`
- `/products` -> `src/app/(admin)/products/page.tsx`
- `/suppliers` -> `src/app/(admin)/suppliers/page.tsx`
- `/users` -> `src/app/(admin)/users/page.tsx`
- `/signin` -> `src/app/(full-width-pages)/(auth)/signin/page.tsx`
- `/signup` -> `src/app/(full-width-pages)/(auth)/signup/page.tsx`
- `/error-404` -> `src/app/(full-width-pages)/(error-pages)/error-404/page.tsx`
- `/index` -> `src/app/(full-width-pages)/(home)/index/page.tsx`
- `/policy` -> `src/app/(full-width-pages)/(home)/policy/page.tsx`
- `/returnPolicy` -> `src/app/(full-width-pages)/(home)/returnPolicy/page.tsx`
- `/terms` -> `src/app/(full-width-pages)/(home)/terms/page.tsx`
- `/page.tsx` -> `src/app/page.tsx`

