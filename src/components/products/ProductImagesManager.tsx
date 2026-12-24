"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { compressImage } from "@/lib/image";

const MAX_IMAGES = 8;

type ProductWithImages = { id: number; images: string[] };

/** Photos for one product: add several, pick the cover, remove. The first photo
 *  is the cover shown in lists; the app shows all of them as a carousel. */
export default function ProductImagesManager({ productId, onChange }: { productId: number; onChange?: () => void }) {
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api.get<ProductWithImages>(`/products/${productId}`).then((p) => setImages(p.images ?? [])).catch((e: Error) => setError(e.message));
  }, [productId]);
  useEffect(load, [load]);

  const apply = (p: ProductWithImages) => {
    setImages(p.images ?? []);
    onChange?.();
  };

  const add = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setError(null);
    const room = MAX_IMAGES - images.length;
    if (files.length > room) setError(`Only ${room} more photo${room === 1 ? "" : "s"} fit (max ${MAX_IMAGES}). Extra files were skipped.`);
    // One request per photo keeps each upload small enough for serverless limits.
    for (const [i, file] of files.slice(0, Math.max(room, 0)).entries()) {
      setBusy(`Uploading ${i + 1} of ${Math.min(files.length, room)}...`);
      try {
        const form = new FormData();
        form.append("image", await compressImage(file));
        apply(await api.post<ProductWithImages>(`/products/${productId}/images`, form));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
        break;
      }
    }
    setBusy(null);
  };

  const act = async (label: string, fn: () => Promise<ProductWithImages>) => {
    setError(null);
    setBusy(label);
    try {
      apply(await fn());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const makeCover = (url: string) =>
    act("Updating...", () => api.put<ProductWithImages, null>(`/products/${productId}/images/cover?url=${encodeURIComponent(url)}`, null));
  const remove = (url: string) => {
    if (!confirm("Remove this photo?")) return;
    return act("Removing...", () => api.delete<ProductWithImages>(`/products/${productId}/images?url=${encodeURIComponent(url)}`));
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-white/80">
          Photos ({images.length}/{MAX_IMAGES})
        </label>
        <button
          type="button"
          disabled={!!busy || images.length >= MAX_IMAGES}
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300"
        >
          + Add photos
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={add} />
      </div>

      {images.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 p-4 text-center text-xs text-gray-500">No photos yet. Add one or more.</p>
      ) : (
        <ul className="grid grid-cols-4 gap-2">
          {images.map((url, i) => (
            <li key={url} className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1 top-1 rounded bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Cover</span>}
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-black/55 p-1 opacity-0 transition group-hover:opacity-100">
                {i !== 0 ? (
                  <button type="button" disabled={!!busy} onClick={() => makeCover(url)} className="text-[10px] font-bold text-white hover:underline">
                    Make cover
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" disabled={!!busy} onClick={() => remove(url)} className="text-[10px] font-bold text-red-200 hover:underline">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {busy && <p className="mt-2 text-xs text-gray-500">{busy}</p>}
      {error && <p className="mt-2 text-xs font-medium text-error-500">{error}</p>}
    </div>
  );
}
