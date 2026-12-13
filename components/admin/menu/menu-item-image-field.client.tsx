"use client";

import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

type MenuItemImageFieldProps = {
  idPrefix: string;
  /** Value saved to MongoDB (storage path or external URL). */
  defaultStorageKey?: string | null;
  /** Resolved URL for preview when editing. */
  defaultPreviewUrl?: string | null;
  /** Controlled value when used with react-hook-form. */
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
};

export function MenuItemImageField({
  idPrefix,
  defaultStorageKey = null,
  defaultPreviewUrl = null,
  value,
  onChange,
  disabled,
  onUploadingChange,
}: MenuItemImageFieldProps) {
  const controlled = onChange !== undefined;
  const inputRef = useRef<HTMLInputElement>(null);
  const [storageKey, setStorageKey] = useState(defaultStorageKey ?? "");
  const [preview, setPreview] = useState<string | null>(
    defaultPreviewUrl ?? defaultStorageKey,
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFileChange(file: File | null) {
    if (!file) {
      return;
    }
    setError(null);
    setUploading(true);
    onUploadingChange?.(true);

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/menu-items/upload", {
        method: "POST",
        body,
      });
      const json = (await response.json()) as {
        data?: { path: string; url: string };
        error?: string;
      };
      if (!response.ok) {
        throw new Error(json.error ?? "Upload failed");
      }
      const path = json.data?.path;
      const url = json.data?.url;
      if (!path || !url) {
        throw new Error("Upload failed");
      }
      if (controlled) {
        onChange?.(path);
      } else {
        setStorageKey(path);
      }
      setPreview(url);
    } catch (err) {
      setPreview(preview);
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
      URL.revokeObjectURL(localPreview);
    }
  }

  function clearImage() {
    if (controlled) {
      onChange?.("");
    } else {
      setStorageKey("");
    }
    setPreview(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${idPrefix}-image`}>Photo</Label>
      {!controlled ? (
        <input type="hidden" name="imageUrl" value={storageKey} readOnly />
      ) : null}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-input p-3">
        <div
          className={cn(
            "relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted sm:size-24",
            preview && "border-solid",
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed Supabase URLs
            <img
              src={preview}
              alt="Menu photo preview"
              className="size-full object-cover"
            />
          ) : (
            <ImageIcon className="size-8 text-muted-foreground/50" />
          )}
          {uploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Loader2 className="size-5 animate-spin text-primary" />
            </div>
          ) : null}
        </div>
        <div className="flex min-w-32 flex-1 flex-col items-start gap-2">
          <input
            ref={inputRef}
            id={`${idPrefix}-image`}
            type="file"
            accept={ACCEPT}
            disabled={disabled || uploading}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              void onFileChange(file);
            }}
          />
          <div className="flex flex-wrap items-center gap-1">
            <Button type="button" variant="outline" size="sm"
              onClick={() => inputRef.current?.click()} disabled={disabled || uploading}>
              <Upload />
              {uploading ? "Uploading…" : preview ? "Replace" : "Add photo"}
            </Button>
            {preview && !uploading && (
              <Button type="button" variant="ghost" size="sm" aria-label="Remove photo"
                className="text-destructive" onClick={clearImage} disabled={disabled}>
                <X /> Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">JPEG, PNG, WebP or GIF · Up to 5 MB</p>
          {error ? (
            <p className="text-xs text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
