"use client";

import Image from "next/image";

type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
  image?: string | null;
  images?: string[];
  is_active?: boolean;
};

type Props = {
  products: Product[];
  onProductEdit: (productId: number) => void;
  onProductDelete: (productId: number) => void;
};

export default function ProductsTable({ products, onProductEdit, onProductDelete }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/[0.03]">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              Image
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              Price
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              Stock
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100 dark:divide-gray-800 dark:bg-transparent">
          {products.map((product) => (
            <tr key={product.id}>
              <td className="px-6 py-4">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-md object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gray-100 text-gray-400 dark:bg-gray-800">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 5C4 4.44772 4.44772 4 5 4H19C19.5523 4 20 4.44772 20 5V19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 4 19V5Z" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M4 15L8.5 11L12 14L16 10L20 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="8" cy="8.5" r="1.25" fill="currentColor" />
                    </svg>
                  </div>
                )}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                {product.name}
                {(product.images?.length ?? 0) > 1 && (
                  <span className="ml-2 text-xs text-gray-400">{product.images?.length} photos</span>
                )}
                {product.is_active === false && (
                  <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">Hidden</span>
                )}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                R{product.price.toFixed(2)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                {product.stock} {product.unit}
              </td>
              <td className="px-6 py-4 text-sm text-right">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onProductEdit(Number(product.id))}
                    className="text-xs text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onProductDelete(Number(product.id))}
                    className="text-xs text-red-600 hover:underline dark:text-blue-400"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
