"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/rich-text-editor";
import { uploadAdminImage } from "@/lib/cloudinary-upload";

export default function AdminBlogPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [blogForm, setBlogForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    image: "",
  });
  const [editingBlog, setEditingBlog] = useState<string | null>(null);

  const fetchBlogs = () => {
    fetch("/api/blog?includeContent=true")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBlogs(data);
      });
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  async function handleBlogSubmit(e: React.FormEvent) {
    e.preventDefault();
    let imageUrl = blogForm.image;
    if (imageUrl && typeof imageUrl !== "string") {
      imageUrl = await uploadAdminImage(imageUrl as any);
    }
    const payload = { ...blogForm, image: imageUrl };
    const method = editingBlog ? "PUT" : "POST";
    const res = await fetch("/api/blog", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingBlog ? { id: editingBlog, ...payload } : payload),
    });
    if (res.ok) {
      setBlogForm({ title: "", slug: "", excerpt: "", content: "", image: "" });
      setEditingBlog(null);
      fetchBlogs();
    }
  }

  function handleBlogEdit(blog: any) {
    setBlogForm({
      title: blog.title,
      slug: blog.slug || "",
      excerpt: blog.excerpt,
      content: blog.content,
      image: blog.image || "",
    });
    setEditingBlog(blog.id);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handleBlogDelete(id: string) {
    if (confirm("Delete this blog post?")) {
      await fetch("/api/blog", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchBlogs();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Blog</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingBlog ? "Edit Blog Post" : "Add Blog Post"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBlogSubmit} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={blogForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setBlogForm((f) => ({
                    ...f,
                    title,
                    slug: editingBlog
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
                value={blogForm.slug}
                onChange={(e) => setBlogForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="e.g. travel-guide-sri-lanka"
              />
            </div>
            <div>
              <Label>Excerpt</Label>
              <Input
                value={blogForm.excerpt}
                onChange={(e) => setBlogForm((f) => ({ ...f, excerpt: e.target.value }))}
              />
            </div>
            <div>
              <Label>Content</Label>
              <RichTextEditor
                value={blogForm.content}
                onChange={(val) => setBlogForm((f) => ({ ...f, content: val }))}
              />
            </div>
            <div>
              <Label>Image URL</Label>
              <Input
                value={blogForm.image}
                onChange={(e) => setBlogForm((f) => ({ ...f, image: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="default">
                {editingBlog ? "Update" : "Add"} Blog Post
              </Button>
              {editingBlog && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingBlog(null);
                    setBlogForm({ title: "", slug: "", excerpt: "", content: "", image: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          <div className="mt-6 overflow-x-auto">
            <h3 className="font-semibold mb-2">Existing Blog Posts</h3>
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
                {blogs.map((blog) => (
                  <tr key={blog.id}>
                    <td className="px-4 py-2 border font-medium">{blog.title}</td>
                    <td className="px-4 py-2 border font-mono text-xs text-blue-600">{blog.slug || "-"}</td>
                    <td className="px-4 py-2 border">
                      {blog.excerpt?.length > 50 ? blog.excerpt.slice(0, 50) + "..." : blog.excerpt}
                    </td>
                    <td className="px-4 py-2 border">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleBlogEdit(blog)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleBlogDelete(blog.id)}>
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
