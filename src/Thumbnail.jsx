import React, { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Cover, themes } from "./Art";

async function prepare(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 8 * 1024 * 1024
  )
    throw Error("Choose a JPG, PNG or WebP up to 8 MB.");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw Error("This image could not be opened. Try another file.");
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#111219";
    ctx.fillRect(0, 0, 960, 480);
    const scale = Math.max(960 / bitmap.width, 480 / bitmap.height);
    const w = bitmap.width * scale,
      h = bitmap.height * scale;
    ctx.drawImage(bitmap, (960 - w) / 2, (480 - h) / 2, w, h);
    for (const quality of [0.89, 0.78, 0.62, 0.45]) {
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= 400000) return data;
    }
    throw Error("This image is too detailed. Try a smaller image.");
  } finally {
    bitmap.close();
  }
}
export function Thumbnail({ project, title, processing, setProcessing }) {
  const [cover, setCover] = useState(project.cover || "wave");
  const [image, setImage] = useState(project.thumbnail || "");
  const [error, setError] = useState("");
  const input = useRef(null);
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setProcessing(true);
    try {
      setImage(await prepare(file));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }
  return (
    <fieldset disabled={processing} className="thumbnail">
      <legend>Project thumbnail</legend>
      <Cover
        project={{ cover, title: title || "Your project", thumbnail: image }}
      />
      <div className="swatches">
        {Object.keys(themes).map((theme) => (
          <button
            key={theme}
            type="button"
            aria-label={theme + " cover"}
            aria-pressed={!image && cover === theme}
            onClick={() => {
              setCover(theme);
              setImage("");
              setError("");
            }}
            className={theme}
          />
        ))}
      </div>
      <input
        hidden
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={upload}
        aria-label="Custom thumbnail"
      />
      <div className="upload">
        <button
          type="button"
          className="outline"
          onClick={() => input.current.click()}
        >
          <ImagePlus size={17} />
          {processing
            ? "Preparing…"
            : image
              ? "Replace image"
              : "Upload thumbnail"}
        </button>
        {image && (
          <button
            type="button"
            aria-label="Remove thumbnail"
            onClick={() => {
              setImage("");
              setError("");
            }}
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>
      <small>JPG, PNG or WebP · Up to 8 MB · Center crop 2:1</small>
      {error && <p role="alert">{error}</p>}
      <input type="hidden" name="cover" value={cover} />
      <input type="hidden" name="thumbnail" value={image} />
    </fieldset>
  );
}
