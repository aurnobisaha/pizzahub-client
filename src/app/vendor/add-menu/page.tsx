
"use client";

import { useState } from "react";
import { ImagePlus, Pizza } from "lucide-react";
import toast from "react-hot-toast";

export default function AddMenuPage() {
  const [imagePreview, setImagePreview] = useState("");

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      setImagePreview(URL.createObjectURL(file));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.success("Form design is ready!");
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
                <img
                  src={imagePreview}
                  alt="Pizza preview"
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
            className="w-full rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
          >
            Add Pizza
          </button>
        </form>
      </div>
    </main>
  );
}
