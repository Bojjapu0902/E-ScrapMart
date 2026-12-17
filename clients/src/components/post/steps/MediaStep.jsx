import React, { useRef, useState } from 'react';
import { uploadApi } from '../../../services/api';
import { CameraIcon, PlusIcon, CloseIcon } from '../../common/Icons';

const MAX = 5;

export default function MediaStep({ images, onChange, category = 'general' }) {
  const fileRef              = useRef();
  const [uploading, setUploading] = useState(false);
  const [error,     setError]     = useState('');

  const handleFile = async (e) => {
    const selected  = Array.from(e.target.files);
    const remaining = MAX - images.length;
    const toUpload  = selected.slice(0, remaining);
    if (!toUpload.length) return;

    // Validate file types + sizes before sending
    for (const f of toUpload) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type)) {
        setError('Only JPEG, PNG and WEBP images are allowed.');
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setError(`"${f.name}" exceeds 5 MB limit.`);
        return;
      }
    }

    setError('');
    setUploading(true);
    try {
      const res = await uploadApi.images(toUpload, category);
      onChange([...images, ...res.urls]);
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      // Reset the input so the same file can be re-selected after an error
      e.target.value = '';
    }
  };

  const remove = (i) => onChange(images.filter((_, j) => j !== i));

  const makeMain = (i) => {
    if (i === 0) return;
    const arr = [...images];
    [arr[0], arr[i]] = [arr[i], arr[0]];
    onChange(arr);
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-1">
        Upload Photos <span className="text-red-500">*</span>
      </h2>
      <p className="text-ink-muted text-sm mb-2">
        At least <strong>1 photo is required</strong>. Up to {MAX} images.
      </p>
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-5 text-xs text-blue-700 flex items-start gap-2">
        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Tip: First image will be your cover photo. Click any thumbnail to set it as main image.
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={handleFile}
        disabled={uploading}
      />

      {/* Error banner */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* Drop zone */}
      {images.length < MAX && (
        <div
          onClick={() => !uploading && fileRef.current.click()}
          className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all group
            ${uploading
              ? 'border-primary/40 bg-primary/5 cursor-wait'
              : 'border-gray-300 cursor-pointer hover:border-primary hover:bg-primary/5'
            }`}
        >
          {uploading ? (
            <>
              <div className="flex items-center justify-center mb-3">
                <span className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              </div>
              <p className="text-primary font-semibold text-sm">Uploading…</p>
              <p className="text-ink-subtle text-xs mt-1">Please wait while your images upload</p>
            </>
          ) : (
            <>
              <div className="mb-3 group-hover:scale-110 transition-transform">
                <CameraIcon className="w-12 h-12 text-ink-subtle mx-auto" />
              </div>
              <p className="text-gray-600 font-semibold">Click to upload photos</p>
              <p className="text-ink-subtle text-xs mt-1">JPEG, PNG, WEBP — max 5 MB each</p>
              <p className="text-ink-subtle text-xs mt-0.5">
                {MAX - images.length} slot{MAX - images.length !== 1 ? 's' : ''} remaining
              </p>
            </>
          )}
        </div>
      )}

      {/* Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
          {images.map((img, i) => (
            <div key={img} className="relative group">
              <img
                src={img}
                alt=""
                onClick={() => makeMain(i)}
                className={`w-full aspect-square object-cover rounded-xl cursor-pointer border-2 transition-all
                  ${i === 0 ? 'border-primary shadow-md' : 'border-transparent hover:border-primary/50'}`}
              />
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1 right-1 text-center text-xs bg-primary/80 text-white rounded-md py-0.5">
                  Cover
                </span>
              )}
              <button
                onClick={() => remove(i)}
                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 shadow opacity-0 group-hover:opacity-100 transition"
              >
                <CloseIcon className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Add-more tile */}
          {images.length < MAX && !uploading && (
            <button
              onClick={() => fileRef.current.click()}
              className="aspect-square border-2 border-dashed border-line rounded-xl flex flex-col items-center justify-center text-ink-subtle hover:border-primary hover:text-primary transition text-xs gap-1"
            >
              <PlusIcon className="w-6 h-6" />
              Add
            </button>
          )}
        </div>
      )}
    </div>
  );
}
