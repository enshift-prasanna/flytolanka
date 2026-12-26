"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/rich-text-editor";
import { uploadAdminImage } from "@/lib/cloudinary-upload";

export default function AdminThingsToDoPage() {
  const [things, setThings] = useState<any[]>([]);
  const [thingsForm, setThingsForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    image: "",
  });
  const [editingThings, setEditingThings] = useState<string | null>(null);

  const fetchThings = () => {
    fetch("/api/things-to-do?includeContent=true")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setThings(data);
      });
  };

  useEffect(() => {
    fetchThings();
  }, []);

  async function handleThingsSubmit(e: React.FormEvent) {
    e.preventDefault();
    let imageUrl = thingsForm.image;
    if (imageUrl && typeof imageUrl !== "string") {
      imageUrl = await uploadAdminImage(imageUrl as any);
    }
    const payload = { ...thingsForm, image: imageUrl };
    const method = editingThings ? "PUT" : "POST";
    const res = await fetch("/api/things-to-do", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingThings ? { id: editingThings, ...payload } : payload),
    });
    if (res.ok) {
      setThingsForm({ title: "", slug: "", excerpt: "", content: "", image: "" });
      setEditingThings(null);
      fetchThings();
    }
  }

  function handleThingsEdit(item: any) {
    setThingsForm({
      title: item.title,
      slug: item.slug || "",
      excerpt: item.excerpt,
      content: item.content,
      image: item.image || "",
    });
    setEditingThings(item.id);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handleThingsDelete(id: string) {
    if (confirm("Delete this Things to Do post?")) {
      await fetch("/api/things-to-do", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchThings();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Things to Do</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingThings ? "Edit Things to Do" : "Add Things to Do"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleThingsSubmit} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={thingsForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setThingsForm((f) => ({
                    ...f,
                    title,
                    slug: editingThings
                      ? f.slug
                      : title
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
                value={thingsForm.slug}
                onChange={(e) => setThingsForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="e.g. things-to-do-in-colombo"
              />
            </div>
            <div>
              <Label>Excerpt</Label>
              <Input
                value={thingsForm.excerpt}
                onChange={(e) => setThingsForm((f) => ({ ...f, excerpt: e.target.value }))}
              />
            </div>
            <div>
              <Label>Content</Label>
              <RichTextEditor
                value={thingsForm.content}
                onChange={(val) => setThingsForm((f) => ({ ...f, content: val }))}
              />
            </div>
            <div>
              <Label>Image URL</Label>
              <Input
                value={thingsForm.image}
                onChange={(e) => setThingsForm((f) => ({ ...f, image: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="default">
                {editingThings ? "Update" : "Add"} Things to Do
              </Button>
              {editingThings && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingThings(null);
                    setThingsForm({ title: "", slug: "", excerpt: "", content: "", image: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          <div className="mt-6 overflow-x-auto">
            <h3 className="font-semibold mb-2">Existing Things to Do</h3>
            <table className="min-w-full bg-white border rounded text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 border">Title</th>
                  <th className="px-4 py-2 border">Slug</th>
                  <th className="px-4 py-2 border">Excerpt</th>
                  <th className="px-4 py-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {things.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2 border font-medium">{item.title}</td>
                    <td className="px-4 py-2 border font-mono text-xs text-blue-600">{item.slug || "-"}</td>
                    <td className="px-4 py-2 border">
                      {item.excerpt?.length > 50 ? item.excerpt.slice(0, 50) + "..." : item.excerpt}
                    </td>
                    <td className="px-4 py-2 border">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleThingsEdit(item)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleThingsDelete(item.id)}>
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
