import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import Flash from "@/components/Flash";
import { createCategory, deleteCategory, renameCategory } from "../actions";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const result = await api<Category[]>("/admin/categories");
  if (!result.ok) return <p className="flash error">{result.error}</p>;
  return (
    <>
      <h1>Categories</h1>
      <Flash searchParams={await searchParams} />
      <form action={createCategory} className="toolbar">
        <input name="name" placeholder="New category name" required aria-label="New category name" />
        <button>Add category</button>
      </form>
      <table>
        <thead><tr><th>Name</th><th /></tr></thead>
        <tbody>
          {result.data.map((c) => (
            <tr key={c.id}>
              <td>
                <form action={renameCategory} className="row-form">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="name" defaultValue={c.name} required aria-label={`Name of ${c.name}`} />
                  <button className="secondary">Rename</button>
                </form>
              </td>
              <td>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className="danger">Delete</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">A category with products cannot be deleted.</p>
    </>
  );
}
