import { authorizedFetch } from "@/redux/api/baseApi";
import type { IApiErrorBody, IApiResponse, IListMeta, IUploadedFile } from "@/types";

const errorMessageOf = async (res: Response, fallback: string) => {
  try {
    const body = (await res.json()) as IApiErrorBody;
    return body?.error?.message || fallback;
  } catch {
    return fallback;
  }
};

/**
 * Open or save a backend PDF (`/quotes/:id/pdf`, `/contracts/:id/pdf`, `/invoices/:id/pdf`).
 * These need the Bearer header, so a plain <a href> can't be used.
 */
export const downloadPdf = async (path: string, { inline = false, fileName = "document.pdf" } = {}) => {
  const res = await authorizedFetch(inline ? `${path}${path.includes("?") ? "&" : "?"}inline=true` : path);
  if (!res.ok) throw new Error(await errorMessageOf(res, "Could not download the PDF"));
  const url = URL.createObjectURL(await res.blob());
  if (inline) {
    window.open(url, "_blank", "noopener");
  } else {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** `POST /uploads` (multipart field `files`, max 4 per call). Returns the stored files. */
export const uploadFiles = async (files: File[], poolId?: string): Promise<IUploadedFile[]> => {
  if (files.length > 4) throw new Error("You can upload at most 4 files at a time");
  const form = new FormData();
  files.forEach((file) => form.append("files", file));
  if (poolId) form.append("poolId", poolId);
  const res = await authorizedFetch("/uploads", { method: "POST", body: form });
  if (!res.ok) throw new Error(await errorMessageOf(res, "Upload failed"));
  return ((await res.json()) as IApiResponse<IUploadedFile[]>).data;
};

/** Save any backend file (e.g. `GET /leads/export` → .xlsx) under `fileName`. */
export const downloadFile = async (path: string, fileName: string) => {
  const res = await authorizedFetch(path);
  if (!res.ok) throw new Error(await errorMessageOf(res, "Could not download the file"));
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** Multipart upload of one file in field `file` (e.g. `POST /leads/import`). Returns `data`. */
export const uploadOneFile = async <T,>(path: string, file: File): Promise<T> => {
  const form = new FormData();
  form.append("file", file);
  const res = await authorizedFetch(path, { method: "POST", body: form });
  if (!res.ok) throw new Error(await errorMessageOf(res, "Upload failed"));
  return ((await res.json()) as IApiResponse<T>).data;
};

/** Map a list response's `meta` onto ReusableTable's pagination props. */
export const tablePagination = (meta?: IListMeta) => ({
  currentPage: meta?.page ?? 1,
  limit: meta?.limit ?? 20,
  total: meta?.total ?? 0,
});
