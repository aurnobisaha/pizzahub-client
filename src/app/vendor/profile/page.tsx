
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { Save, User, Store, Camera } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function VendorProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession();

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const localPreviewRef = useRef<string | null>(null);

  const name = nameInput ?? session?.user?.name ?? "";
  const preview = localPreview ?? session?.user?.image ?? "";

  useEffect(() => {
    return () => {
      if (localPreviewRef.current) {
        URL.revokeObjectURL(localPreviewRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (session?.user) {
      // Business name session-e na thakle user-er current value
      // input-e manually deya jabe.
    }
  }, [session]);

  const clearLocalPreview = () => {
    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
      localPreviewRef.current = null;
    }
    setLocalPreview(null);
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      e.target.value = "";
      return;
    }

    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
    }

    const url = URL.createObjectURL(file);
    localPreviewRef.current = url;

    setSelectedImage(file);
    setLocalPreview(url);
  };

  const handleUpdate = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !businessName.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found");
      }

      let imageUrl: string | undefined;

      if (selectedImage) {
        const formData = new FormData();
        formData.append("image", selectedImage);

        const uploadResponse = await fetch(`${API_URL}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(uploadData.message || "Image upload failed");
        }

        imageUrl = uploadData.imageUrl;
      }

      const updateData: {
        name: string;
        businessName: string;
        image?: string;
      } = {
        name: name.trim(),
        businessName: businessName.trim(),
      };

      if (imageUrl) {
        updateData.image = imageUrl;
      }

      const response = await fetch(`${API_URL}/vendor/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      toast.success("Profile updated successfully!");

      setSelectedImage(null);
      setNameInput(null);
      clearLocalPreview();

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await refetch();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return <div className="p-8 text-center">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-[#fffaf5] p-4 text-gray-800 dark:bg-[#15161b] dark:text-white sm:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Manage your vendor account information.
          </p>
        </div>

        <form
          onSubmit={handleUpdate}
          className="space-y-6 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-[#222630]"
        >
          {/* Profile Image */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              {preview ? (
                <Image
                  src={preview}
                  alt="Profile"
                  width={112}
                  height={112}
                  unoptimized
                  className="h-28 w-28 rounded-full border-4 border-orange-100 object-cover dark:border-gray-600"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-gray-700">
                  <User size={48} />
                </div>
              )}

              <label
                htmlFor="profileImage"
                className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-orange-600 text-white shadow-md transition hover:bg-orange-700"
              >
                <Camera size={17} />
              </label>
            </div>

            <input
              ref={fileInputRef}
              id="profileImage"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            <label
              htmlFor="profileImage"
              className="cursor-pointer text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              Change Profile Picture
            </label>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Maximum image size: 5MB
            </p>
          </div>

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Full Name
            </label>

            <div className="relative">
              <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-200 bg-transparent py-3 pl-11 pr-4 outline-none focus:border-orange-500 dark:border-gray-600"
                required
              />
            </div>
          </div>

          {/* Business Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Business Name
            </label>

            <div className="relative">
              <Store className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Enter your business name"
                className="w-full rounded-lg border border-gray-200 bg-transparent py-3 pl-11 pr-4 outline-none focus:border-orange-500 dark:border-gray-600"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Email Address
            </label>

            <div className="relative">
              <input
                type="email"
                value={session?.user?.email ?? ""}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 outline-none dark:border-gray-600 dark:bg-[#15161b]"
              />
            </div>

            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Email address cannot be changed.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={18} />
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
