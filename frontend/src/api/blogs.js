import { apiRequest } from "./client.js";

export const getBlogs = signal => apiRequest("/blogs", { signal });

export const getBlog = (id, signal) => apiRequest(`/blogs/${id}`, { signal });

export const createBlog = blog =>
  apiRequest("/blogs", { method: "POST", body: blog });

export const updateBlog = (id, blog) =>
  apiRequest(`/blogs/${id}`, { method: "PUT", body: blog });

export const deleteBlog = id => apiRequest(`/blogs/${id}`, { method: "DELETE" });
