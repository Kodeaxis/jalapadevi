import React, { useRef, useState } from 'react';
import { Upload, Star, Trash2, RefreshCw, AlertCircle, Image as ImageIcon } from 'lucide-react';
import {
  deleteCloudImageIfOwned,
  formatBytes,
  uploadOptimizedImageToCloud,
} from '../../utils/imageUpload';

interface CloudImageUploaderProps {
  folder: 'products' | 'posts';
  entityId: string;
  primaryImage: string;
  secondaryImages?: string[];
  multiple?: boolean;
  label?: string;
  onChange: (primary: string, secondary: string[]) => void;
}

export const CloudImageUploader: React.FC<CloudImageUploaderProps> = ({
  folder,
  entityId,
  primaryImage,
  secondaryImages = [],
  multiple = true,
  label = 'Product Images (JPG, JPEG, PNG, WebP)',
  onChange,
}) => {
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const allImages = [primaryImage, ...secondaryImages].filter(Boolean);

  const commitImages = (nextList: string[]) => {
    const clean = nextList.filter(Boolean);
    onChange(clean[0] || '', clean.slice(1));
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    setStatusMsg('');
    setUploading(true);

    try {
      const nextList = [...allImages];
      const summaries: string[] = [];

      for (const file of Array.from(files)) {
        const res = await uploadOptimizedImageToCloud(file, folder, entityId || 'draft');
        if (multiple) {
          if (nextList.length < 11) {
            nextList.push(res.url);
          }
        } else {
          nextList.splice(0, nextList.length, res.url);
        }
        summaries.push(
          `${file.name} (${formatBytes(res.originalBytes)} -> ${formatBytes(res.optimizedBytes)}, ${res.width}x${res.height})`
        );
      }

      commitImages(nextList);
      setStatusMsg(`Uploaded to Cloud Storage: ${summaries.join(' · ')}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (addInputRef.current) addInputRef.current.value = '';
    }
  };

  const handleReplaceFile = async (files: FileList | null) => {
    if (!files || files.length === 0 || replaceIndex === null) return;
    const file = files[0];
    setErrorMsg('');
    setStatusMsg('');
    setUploading(true);

    try {
      const oldUrl = allImages[replaceIndex];
      const res = await uploadOptimizedImageToCloud(file, folder, entityId || 'draft');
      const nextList = [...allImages];
      nextList[replaceIndex] = res.url;
      commitImages(nextList);
      if (oldUrl) {
        await deleteCloudImageIfOwned(oldUrl);
      }
      setStatusMsg(
        `Replaced image (${formatBytes(res.originalBytes)} -> ${formatBytes(res.optimizedBytes)})`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Replacement failed.');
    } finally {
      setUploading(false);
      setReplaceIndex(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0 || index < 0 || index >= allImages.length) return;
    const chosen = allImages[index];
    const rest = allImages.filter((_, idx) => idx !== index);
    commitImages([chosen, ...rest]);
  };

  const handleDelete = async (index: number) => {
    const target = allImages[index];
    const nextList = allImages.filter((_, idx) => idx !== index);
    commitImages(nextList);
    if (target) {
      await deleteCloudImageIfOwned(target);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#36423B]">{label}</label>
        <span className="text-[11px] text-[#525E57]">
          Auto-resized &amp; compressed before Firebase Storage upload
        </span>
      </div>

      {/* Drop / Upload Trigger */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleUploadFiles(e.dataTransfer.files);
        }}
        className="border-2 border-dashed border-[#CFD8D2] bg-[#F8F9F7] rounded-lg p-4 text-center space-y-2"
      >
        <input
          ref={addInputRef}
          type="file"
          multiple={multiple}
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(e) => void handleUploadFiles(e.target.files)}
          className="hidden"
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(e) => void handleReplaceFile(e.target.files)}
          className="hidden"
        />

        <Upload className="w-5 h-5 text-[#113D2B] mx-auto" aria-hidden="true" />
        <p className="text-xs text-[#36423B]">
          Drag &amp; drop {multiple ? 'one or multiple images' : 'a banner image'} here, or{' '}
          <button
            type="button"
            disabled={uploading}
            onClick={() => addInputRef.current?.click()}
            className="font-semibold text-[#D96B1B] hover:underline cursor-pointer"
          >
            {uploading ? 'Optimizing & Uploading...' : 'browse files'}
          </button>
        </p>
        <p className="text-[11px] text-[#6B7870]">
          Supported formats: JPG, JPEG, PNG, WebP (optimized up to 1400px in Cloud Storage)
        </p>
      </div>

      {statusMsg && (
        <p className="text-[11px] text-[#113D2B] bg-[#F1F6F3] border border-[#DCE6E0] rounded px-3 py-2">
          {statusMsg}
        </p>
      )}

      {errorMsg && (
        <div className="text-[11px] text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded px-3 py-2 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Image Preview Gallery */}
      {allImages.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {allImages.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`border rounded-md overflow-hidden bg-white flex flex-col ${
                idx === 0 ? 'border-[#113D2B] ring-1 ring-[#113D2B]' : 'border-[#DCE3DE]'
              }`}
            >
              <div className="aspect-[4/3] bg-[#F8F9F7] relative p-1.5 flex items-center justify-center">
                <img
                  src={url}
                  alt={`Uploaded preview ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
                {idx === 0 && (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-[#113D2B] text-white rounded">
                    Primary
                  </span>
                )}
              </div>

              <div className="p-2 border-t border-[#EAEFEA] flex items-center justify-between gap-1 bg-[#FCFDFC]">
                {idx !== 0 && multiple ? (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(idx)}
                    title="Set as Primary Image"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-[#113D2B] bg-[#F1F6F3] hover:bg-[#E1ECE5] rounded cursor-pointer"
                  >
                    <Star className="w-3 h-3" aria-hidden="true" />
                    Primary
                  </button>
                ) : (
                  <span className="text-[10px] font-medium text-[#525E57]">
                    {idx === 0 ? 'Main Photo' : `Photo ${idx + 1}`}
                  </span>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setReplaceIndex(idx);
                      replaceInputRef.current?.click();
                    }}
                    title="Replace image"
                    className="p-1 text-[#36423B] hover:text-[#113D2B] hover:bg-[#F1F6F3] rounded cursor-pointer"
                    aria-label="Replace image"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => void handleDelete(idx)}
                    title="Remove image"
                    className="p-1 text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                    aria-label="Delete image"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-3 bg-white border border-[#EAEFEA] rounded flex items-center gap-2 text-xs text-[#6B7870]">
          <ImageIcon className="w-4 h-4" aria-hidden="true" />
          <span>No image attached yet. Upload from device or leave empty.</span>
        </div>
      )}
    </div>
  );
};
