import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Product, ProductInput } from "../types";
import { CATEGORIES, SHOP_ZONES, categoryOf, getShelf, getZone } from "../data/zones";
import { deleteProduct, productImageUrl, saveProduct, useProducts } from "../lib/db";
import {
  ConfirmDialog,
  Field,
  ImageField,
  inputCls,
  selectCls,
  toast,
} from "../components/ui";

const emptyForm: ProductInput = {
  name: "",
  nameGu: "",
  aliases: [],
  category: "candy",
  zoneId: "candy-section",
  shelfId: "middle",
  notes: "",
};

function ProductForm({
  initial,
  editingId,
  onClose,
}: {
  initial: ProductInput;
  editingId: string | null;
  onClose: () => void;
}) {
  const [form, setForm] = useState<ProductInput>(initial);
  const [aliases, setAliases] = useState<string[]>(initial.aliases ?? []);
  const [aliasDraft, setAliasDraft] = useState("");
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [existingImg, setExistingImg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const zone = getZone(form.zoneId) ?? SHOP_ZONES[0];

  useEffect(() => {
    let live = true;
    if (editingId) {
      productImageUrl(editingId).then((u) => {
        if (live) setExistingImg(u);
      });
    }
    return () => {
      live = false;
    };
  }, [editingId]);

  const addAlias = () => {
    const t = aliasDraft.trim();
    if (!t) return;
    if (aliases.some((a) => a.toLowerCase() === t.toLowerCase())) {
      setAliasDraft("");
      return;
    }
    setAliases((xs) => [...xs, t]);
    setAliasDraft("");
  };

  /* keep shelf valid when zone changes */
  const setZone = (zoneId: string) => {
    const z = getZone(zoneId);
    setForm((f) => ({
      ...f,
      zoneId,
      shelfId: z?.shelves[0]?.id ?? "",
    }));
  };

  const blobUrl = useMemo(
    () => (imageBlob ? URL.createObjectURL(imageBlob) : null),
    [imageBlob],
  );
  useEffect(() => () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  }, [blobUrl]);
  const previewUrl = blobUrl ?? (!removeImage ? existingImg : null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErr("Product name is required.");
      return;
    }
    setBusy(true);
    try {
      await saveProduct({ ...form, aliases }, {
        id: editingId ?? undefined,
        imageBlob,
        removeImage,
      });
      toast(editingId ? "Location updated — search is live." : "Product added — searchable now.");
      onClose();
    } catch {
      setErr("Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/60 anim-fade-in" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto panel-scroll rounded-xl border border-pine-600 bg-pine-900 p-5 anim-pop shadow-2xl"
      >
        <div className="flex items-center gap-2 mb-4">
          <h3 className="font-display font-bold text-cream-50 text-lg">
            {editingId ? "Edit Product" : "Add Product"}
          </h3>
          <span className="text-[12px] text-pine-300">
            {editingId ? "· સ્થાન બદલી શકાય" : "· નવી પ્રોડક્ટ"}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="ml-auto p-1.5 rounded-md text-pine-300 hover:text-cream-50 hover:bg-pine-700 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="space-y-3.5">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <Field label="Product Name" gu="નામ">
              <input
                className={inputCls}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Pulse Mango"
                autoFocus
              />
            </Field>
            <Field label="Gujarati Name" gu="ગુજરાતી નામ" optional>
              <input
                className={inputCls}
                value={form.nameGu ?? ""}
                onChange={(e) => setForm({ ...form, nameGu: e.target.value })}
                placeholder="પલ્સ મેંગો"
              />
            </Field>
          </div>

          <Field label="Aliases (spoken names)" gu="બીજા નામ" optional>
            <div className="flex gap-1.5">
              <input
                className={inputCls}
                value={aliasDraft}
                onChange={(e) => setAliasDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addAlias();
                  }
                }}
                placeholder="e.g. Dairy Milk, Pulse Keri"
              />
              <button
                type="button"
                onClick={addAlias}
                className="shrink-0 rounded-lg border border-pine-600 px-3.5 text-sm font-bold text-cream-100 hover:border-marigold-500/70 hover:text-marigold-300 transition-colors"
              >
                Add
              </button>
            </div>
            {aliases.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {aliases.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1.5 rounded-full border border-pine-600 bg-pine-950/60 pl-3 pr-1.5 py-1 text-[12px] font-semibold text-cream-100"
                  >
                    {a}
                    <button
                      type="button"
                      onClick={() => setAliases((xs) => xs.filter((x) => x !== a))}
                      aria-label={`Remove alias ${a}`}
                      className="grid place-items-center w-4.5 h-4.5 rounded-full text-pine-300 hover:text-chili-400 hover:bg-pine-800 transition-colors"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
            <p className="mt-1.5 text-[11px] text-pine-400 leading-snug">
              Workers can search by any of these names · કામદાર આ નામથી પણ શોધી શકશે.
            </p>
          </Field>

          <Field label="Category" gu="પ્રકાર">
            <select
              className={selectCls}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} · {c.labelGu}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <Field label="Zone (Section)" gu="ઝોન">
              <select
                className={selectCls}
                value={form.zoneId}
                onChange={(e) => setZone(e.target.value)}
              >
                {SHOP_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} · {z.nameGu}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Shelf" gu="છાજલી">
              <select
                className={selectCls}
                value={form.shelfId}
                onChange={(e) => setForm({ ...form, shelfId: e.target.value })}
              >
                {zone.shelves.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {s.nameGu}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="rounded-lg border border-dashed border-pine-600 px-3 py-2 text-[12px] text-pine-300">
            Worker will see:{" "}
            <span className="font-semibold text-marigold-300">
              {zone.nameGu} → {zone.shelves.find((s) => s.id === form.shelfId)?.nameGu ?? "—"}
            </span>{" "}
            ({zone.name}
            {form.shelfId ? ` · ${zone.shelves.find((s) => s.id === form.shelfId)?.name}` : ""})
          </div>

          <ImageField
            label="Product Photo"
            gu="ફોટો"
            url={previewUrl}
            onBlob={(b) => {
              setImageBlob(b);
              setRemoveImage(false);
            }}
            onClear={() => {
              setImageBlob(null);
              setRemoveImage(true);
            }}
          />

          <Field label="Notes" gu="નોંધ" optional>
            <textarea
              className={inputCls + " resize-none"}
              rows={2}
              value={form.notes ?? ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. સ્ટોક જલદી ખાલી થાય છે"
            />
          </Field>

          {err && (
            <p className="rounded-lg border border-chili-500/40 bg-chili-600/10 px-3 py-2 text-[12.5px] text-chili-400">
              {err}
            </p>
          )}

          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-pine-600 px-4 py-2.5 text-sm font-semibold text-cream-100 hover:bg-pine-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-marigold-500 hover:bg-marigold-400 disabled:opacity-60 px-5 py-2.5 text-sm font-display font-bold text-pine-950 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)]"
            >
              {busy ? "Saving…" : editingId ? "Save Changes" : "Save Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function LocationCell({ p }: { p: Product }) {
  const zone = getZone(p.zoneId);
  const shelf = getShelf(p.zoneId, p.shelfId);
  if (!zone) return <span className="text-chili-400 text-xs">Missing zone</span>;
  return (
    <div className="leading-tight">
      <p className="text-[13px] font-semibold text-cream-100">
        {zone.name}
        {shelf ? ` · ${shelf.name}` : ""}
      </p>
      <p className="text-[11.5px] text-pine-300">
        {zone.nameGu}
        {shelf ? ` → ${shelf.nameGu}` : ""}
      </p>
    </div>
  );
}

export function ProductsPanel() {
  const { products, error, reload } = useProducts();
  const [filter, setFilter] = useState("");
  const [formOpen, setFormOpen] = useState<null | { id: string | null; input: ProductInput }>(null);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const list = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return products ?? [];
    return (products ?? []).filter(
      (p) =>
        p.name.toLowerCase().includes(f) ||
        (p.nameGu ?? "").includes(f) ||
        categoryOf(p.category).label.toLowerCase().includes(f),
    );
  }, [products, filter]);

  const openAdd = () =>
    setFormOpen({ id: null, input: { ...emptyForm } });

  const openEdit = (p: Product) =>
    setFormOpen({
      id: p.id,
      input: {
        name: p.name,
        nameGu: p.nameGu ?? "",
        aliases: p.aliases ?? [],
        category: p.category,
        zoneId: p.zoneId,
        shelfId: p.shelfId,
        notes: p.notes ?? "",
      },
    });

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(toDelete.id);
      toast(`“${toDelete.name}” deleted — removed from worker search.`, "info");
    } catch {
      toast("Delete failed — try again.", "err");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const rowActions = (p: Product) => (
    <div className="flex gap-1.5 shrink-0">
      <button
        onClick={() => openEdit(p)}
        className="rounded-md border border-pine-600 px-3 py-1.5 text-xs font-bold text-cream-100 hover:border-marigold-500/70 hover:text-marigold-300 transition-colors"
      >
        Edit · બદલો
      </button>
      <button
        onClick={() => setToDelete(p)}
        className="rounded-md border border-chili-500/50 px-3 py-1.5 text-xs font-bold text-chili-400 hover:bg-chili-600 hover:text-cream-50 transition-colors"
      >
        Delete
      </button>
    </div>
  );

  return (
    <div className="anim-fade-up">
      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-300" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            className={inputCls + " pl-9"}
            placeholder="Search products…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <span className="text-xs font-semibold text-pine-300 bg-pine-800 border border-pine-600 rounded-full px-2.5 py-1">
          {products?.length ?? "…"} products
        </span>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-marigold-500 hover:bg-marigold-400 px-4 py-2.5 text-sm font-display font-bold text-pine-950 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)] active:scale-[0.98]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Product
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-chili-500/40 bg-chili-600/10 p-5 text-center">
          <p className="text-sm text-chili-400">Database could not be reached.</p>
          <button onClick={reload} className="mt-2 rounded-lg bg-chili-500 hover:bg-chili-400 px-4 py-2 text-sm font-bold text-cream-50 transition-colors">
            Try Again
          </button>
        </div>
      ) : products === null ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 rounded-lg skeleton-row" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-pine-600 p-8 text-center text-sm text-pine-300">
          {filter ? `No products match “${filter}”.` : "No products yet — add the first one."}
        </div>
      ) : (
        <>
          {/* desktop table */}
          <div className="hidden md:block rounded-xl border border-pine-600 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-pine-800 text-[11px] uppercase tracking-wider text-pine-200">
                <tr>
                  <th className="px-4 py-2.5 font-bold">Product Name</th>
                  <th className="px-4 py-2.5 font-bold">Category</th>
                  <th className="px-4 py-2.5 font-bold">Location</th>
                  <th className="px-4 py-2.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pine-700">
                {list.map((p) => {
                  const cat = categoryOf(p.category);
                  return (
                    <tr key={p.id} className="bg-pine-900/60 hover:bg-pine-800/70 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-cream-50">{p.name}</p>
                        {p.nameGu && <p className="text-[11.5px] text-pine-300">{p.nameGu}</p>}
                        <span className="flex items-center gap-2 mt-0.5">
                          {p.hasImage && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-leaf-400">
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                              </svg>
                              PHOTO
                            </span>
                          )}
                          {(p.aliases?.length ?? 0) > 0 && (
                            <span className="text-[10px] font-bold text-pine-300">
                              {p.aliases.length} alias{p.aliases.length > 1 ? "es" : ""}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] text-pine-200">
                        {cat.label}
                        <span className="block text-[11px] text-pine-400">{cat.labelGu}</span>
                      </td>
                      <td className="px-4 py-3">
                        <LocationCell p={p} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">{rowActions(p)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <ul className="md:hidden space-y-2">
            {list.map((p) => {
              const cat = categoryOf(p.category);
              return (
                <li key={p.id} className="rounded-xl border border-pine-600 bg-pine-900/70 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-cream-50 leading-tight">{p.name}</p>
                      {p.nameGu && <p className="text-[12px] text-pine-300">{p.nameGu}</p>}
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-pine-700 text-pine-100 border border-pine-600">
                        {cat.labelGu}
                      </span>
                    </div>
                    {rowActions(p)}
                  </div>
                  <div className="mt-2 border-t border-pine-700 pt-2">
                    <LocationCell p={p} />
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {formOpen && (
        <ProductForm
          initial={formOpen.input}
          editingId={formOpen.id}
          onClose={() => setFormOpen(null)}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete product?"
        message={
          <>
            Are you sure you want to delete{" "}
            <strong className="text-cream-50">“{toDelete?.name}”</strong>? Workers will no
            longer find it in search.
          </>
        }
        confirmLabel={deleting ? "Deleting…" : "Delete · કાઢો"}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
