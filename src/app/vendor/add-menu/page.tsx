
"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { ImagePlus, Pizza } from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function AddMenuPage() {
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function getToken() {
    const result = await authClient.token();
    return result.data?.token;
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    // Keep the form reference before async operations
    const form = event.currentTarget;

    if (!imageFile) {
      toast.error("Please select a pizza image");
      return;
    }

    try {
      setLoading(true);

      // Get JWT token
      const token = await getToken();

      if (!token) {
        toast.error("Please login again");
        return;
      }

      // Get form information
      const formData = new FormData(form);

      const newItem = {
        itemName: String(formData.get("itemName") || "").trim(),
        category: String(formData.get("category") || ""),
        price: Number(formData.get("price")),
        location: String(formData.get("location") || "").trim(),
        description: String(formData.get("description") || "").trim(),
        images: [] as string[],
      };

      // Upload image to ImgBB
      const uploadData = new FormData();
      uploadData.append("image", imageFile);

      const uploadResponse = await fetch(`${API_URL}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: uploadData,
      });

      const uploadedImage = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadedImage.message || "Image upload failed");
      }

      newItem.images = [uploadedImage.imageUrl];

      // Save pizza in MongoDB
      const response = await fetch(`${API_URL}/menu`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newItem),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add pizza");
      }

      toast.success("Pizza submitted for admin approval!");

      form.reset();
      setImageFile(null);
      setImagePreview("");

    } catch (error) {
      console.error("Add Menu Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Vendor Dashboard
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Add New Pizza
          </h1>

          <p className="mt-3 text-gray-600">
            Add a delicious pizza to your restaurant menu.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl bg-white p-5 shadow-sm sm:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Pizza Name
            </label>

            <input
              type="text"
              name="itemName"
              required
              placeholder="Enter pizza name"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category
              </label>

              <select
                name="category"
                required
                defaultValue=""
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-500"
              >
                <option value="" disabled>
                  Select category
                </option>
                <option>Classic Pizzas</option>
                <option>Cheese Pizzas</option>
                <option>Chicken Pizzas</option>
                <option>Vegetarian Pizzas</option>
                <option>Special Pizzas</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Price (৳)
              </label>

              <input
                type="number"
                name="price"
                min="1"
                required
                placeholder="Enter price"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Location
            </label>

            <input
              type="text"
              name="location"
              required
              placeholder="Enter restaurant location"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description
            </label>

            <textarea
              name="description"
              required
              rows={4}
              placeholder="Describe your delicious pizza..."
              className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Pizza Image
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-300 bg-orange-50 p-6 text-center transition hover:bg-orange-100">
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt="Pizza preview"
                  width={600}
                  height={300}
                  unoptimized
                  className="h-48 w-full rounded-lg object-cover"
                />
              ) : (
                <>
                  <ImagePlus size={40} className="text-orange-500" />

                  <span className="mt-3 font-semibold text-gray-700">
                    Upload Pizza Image
                  </span>

                  <span className="mt-1 text-xs text-gray-500">
                    PNG, JPG or JPEG (Maximum 5MB)
                  </span>
                </>
              )}

              <input
                type="file"
                accept="image/*"
                required
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="rounded-lg bg-orange-50 p-4 text-sm text-gray-600">
            <div className="flex items-center gap-2 font-semibold text-orange-700">
              <Pizza size={18} />
              Admin Approval Required
            </div>

            <p className="mt-2">
              Your pizza will remain pending until an admin approves it.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Adding Pizza..." : "Add Pizza"}
          </button>
        </form>
      </div>
    </main>
  );
}

