"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function ClientForm({
  user,
  accessToken,
}: {
  user: any;
  accessToken: string;
}) {
  const [isEditing, setIsEditing] = useState(false);

  const [form, setForm] = useState({
    name: user.name || "",
    title: user.title || "",
    bio: user.bio || "",
    skills: user.skills?.join(", ") || "",
    contact: {
      phone: user.contactInfo?.phone || "",
      website: user.contactInfo?.website || "",
      linkedin: user.contactInfo?.linkedin || "",
    },
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleContactChange = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    const payload = {
      name: form.name.trim(),
      title: form.title.trim(),
      bio: form.bio.trim(),
      skills: form.skills
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean),
      contactInfo: {
        phone: form.contact.phone.trim(),
        website: form.contact.website.trim(),
        linkedin: form.contact.linkedin.trim(),
      },
    };

    const body = JSON.stringify(payload);
    console.log(body);

    try {
      const res = await fetch("http://localhost:5001/users/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Update failed");
      }

      const data = await res.json();
      console.log("Update response:", data);

      toast.success("Profile updated!");
      setIsEditing(false);
    } catch (err: any) {
      console.error("Update error:", err);
      toast.error("Could not update profile: " + err.message);
    }
  };

  const avatarUrl = useMemo(
    () =>
      `https://api.dicebear.com/9.x/pixel-art/svg?seed=${encodeURIComponent(
        form.name || "User"
      )}`,
    [form.name]
  );

  return (
    <div className="shadow-input mx-auto w-full max-w-md rounded-none bg-white p-4 md:rounded-2xl md:p-8 dark:bg-black">
      <h1 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
        Welcome back
      </h1>

      <div className="flex items-center gap-4 mb-6">
        <img
          src={avatarUrl}
          alt="Avatar"
          width={80}
          height={80}
          className="rounded-full border"
        />
      </div>

      <form className="my-8">
        <div className="mb-4 flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2">
          <div>
            <Label>Firstname</Label>
            <Input
              disabled={!isEditing}
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </div>
          <div>
            <Label>Lastname</Label>
            <Input
              disabled={!isEditing}
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </div>
        </div>

        <div className="mb-4">
          <Label>Title</Label>
          <Input
            disabled={!isEditing}
            value={form.title}
            onChange={(e) => handleChange("title", e.target.value)}
          />
        </div>

        <div className="mb-4">
          <Label>Bio</Label>
          <Input
            disabled={!isEditing}
            value={form.bio}
            onChange={(e) => handleChange("bio", e.target.value)}
          />
        </div>

        <div className="mb-4">
          <Label>Skills (comma-separated)</Label>
          <Input
            disabled={!isEditing}
            value={form.skills}
            onChange={(e) => handleChange("skills", e.target.value)}
          />
        </div>

        <div className="mb-4">
          <Label>Phone</Label>
          <Input
            disabled={!isEditing}
            value={form.contact.phone}
            onChange={(e) => handleContactChange("phone", e.target.value)}
          />
        </div>

        <div className="mb-4">
          <Label>Website</Label>
          <Input
            disabled={!isEditing}
            value={form.contact.website}
            onChange={(e) => handleContactChange("website", e.target.value)}
          />
        </div>

        <div className="mb-4">
          <Label>LinkedIn</Label>
          <Input
            disabled={!isEditing}
            value={form.contact.linkedin}
            onChange={(e) => handleContactChange("linkedin", e.target.value)}
          />
        </div>

        {isEditing ? (
          <Button type="button" className="w-full" onClick={handleSave}>
            Save Changes
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
            {user.role === "freelancer" ? (
              <Link
                href="/dashboard/jobs"
                className="block text-center text-blue-600 hover:underline mt-6"
              >
                Jobs You Might Like
              </Link>
            ) : (
              <Link
                href="/dashboard/jobs/proposals"
                className="block text-center text-blue-600 hover:underline mt-6"
              >
                View Proposals
              </Link>
            )}
          </>
        )}
      </form>
    </div>
  );
}
