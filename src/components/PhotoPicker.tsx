"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";

export const MAX_PHOTO_BYTES = 1024 * 1024; // 1 MB — must match the server limit
const TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PhotoPickerProps {
  id: string;
  label: string;
  hint?: string;
  max: number;
  required?: boolean;
  files: File[];
  onChange: (files: File[]) => void;
}

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

export default function PhotoPicker({ id, label, hint, max, required, files, onChange }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const add = (list: FileList | null) => {
    if (!list) return;
    setError("");
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!TYPES.includes(f.type)) {
        setError(`"${f.name}" is not a JPG, PNG or WebP image.`);
        continue;
      }
      if (f.size > MAX_PHOTO_BYTES) {
        setError(`"${f.name}" is ${mb(f.size)} MB. Each photo must be 1 MB or smaller — please resize or compress it.`);
        continue;
      }
      if (next.length >= max) {
        setError(`You can add up to ${max} photo${max > 1 ? "s" : ""}.`);
        break;
      }
      next.push(f);
    }
    onChange(next);
    if (input.current) input.current.value = "";
  };

  return (
    <div className="form-group full-width">
      <label htmlFor={id}>
        {label}
        {required && <span className="required-dot">*</span>}
      </label>
      <p className="hint">{hint ?? `JPG, PNG or WebP · max 1 MB each · up to ${max}`}</p>

      <div className="pp-grid">
        {previews.map((src, i) => (
          <div key={src} className="pp-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Selected photo ${i + 1}`} />
            <span className="pp-size">{mb(files[i]?.size ?? 0)} MB</span>
            <button type="button" className="pp-remove" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(files.filter((_, j) => j !== i))}>
              ×
            </button>
          </div>
        ))}
        {files.length < max && (
          <button type="button" className="pp-add" onClick={() => input.current?.click()}>
            <Icon name="camera" size={24} />
            <span>Add photo</span>
          </button>
        )}
      </div>

      <input
        ref={input}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={max > 1}
        className="pp-input"
        onChange={(e) => add(e.target.files)}
      />
      {error && (
        <p className="rf-error" role="alert" style={{ marginTop: 10, marginBottom: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}
