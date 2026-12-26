"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadAdminImage } from "@/lib/cloudinary-upload";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
  });
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  const fetchCategories = () => {
    fetch("/api/category")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      });
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  async function handleCategorySubmit(e: React.FormEvent) {
    e.preventDefault();
    let imageUrl = categoryForm.image;
    if (imageUrl && typeof imageUrl !== "string") {
      imageUrl = await uploadAdminImage(imageUrl as any);
    }
    const payload = { ...categoryForm, image: imageUrl };
    const method = editingCategory ? "PUT" : "POST";
    const res = await fetch("/api/category", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingCategory ? { id: editingCategory, ...payload } : payload),
    });
    if (res.ok) {
      setCategoryForm({ name: "", slug: "", description: "", image: "" });
      setEditingCategory(null);
      fetchCategories();
    }
  }

  function handleCategoryEdit(cat: any) {
    setCategoryForm({
      name: cat.name,
      slug: cat.slug || "",
      description: cat.description,
      image: cat.image || "",
    });
    setEditingCategory(cat.id);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handleCategoryDelete(id: string) {
    if (confirm("Delete this category?")) {
      await fetch("/api/category", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchCategories();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingCategory ? "Edit Category" : "Add Category"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCategorySubmit} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                value={categoryForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCategoryForm((f) => ({
                    ...f,
                    name,
                    slug: editingCategory
                      ? f.slug
                      : name
                          .toLowerCase()
                          .trim()
                          .replace(/[^\w\s-]/g, "")
                          .replace(/[\s_-]+/g, "-")
                          .replace(/^-+|-+$/g, ""),
                  }));
                }}
                required
              />
            </div>
            <div>
              <Label>URL Slug (Optional - auto-generated if left blank)</Label>
              <Input
                value={categoryForm.slug}
                onChange={(e) => setCategoryForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="e.g. day-tours"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={categoryForm.description}
                onChange={(e) => setCategoryForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div>
              <Label>Image URL</Label>
              <Input
                value={categoryForm.image}
                onChange={(e) => setCategoryForm((f) => ({ ...f, image: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="default">
                {editingCategory ? "Update" : "Add"} Category
              </Button>
              {editingCategory && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryForm({ name: "", slug: "", description: "", image: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          <div className="mt-6 overflow-x-auto">
            <h3 className="font-semibold mb-2">Existing Categories</h3>
            <table className="min-w-full bg-white border rounded text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 border">Image</th>
                  <th className="px-4 py-2 border">Title</th>
                  <th className="px-4 py-2 border">Slug</th>
                  <th className="px-4 py-2 border">Description</th>
                  <th className="px-4 py-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="px-4 py-2 border">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="h-12 w-12 object-cover rounded" />
                      ) : (
                        <span className="text-gray-400">No image</span>
                      )}
                    </td>
                    <td className="px-4 py-2 border font-medium">{cat.name}</td>
                    <td className="px-4 py-2 border font-mono text-xs text-blue-600">{cat.slug || "-"}</td>
                    <td className="px-4 py-2 border">
                      {cat.description?.length > 50 ? cat.description.slice(0, 50) + "..." : cat.description}
                    </td>
                    <td className="px-4 py-2 border">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleCategoryEdit(cat)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleCategoryDelete(cat.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
