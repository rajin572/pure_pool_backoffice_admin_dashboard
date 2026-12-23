import { useRef } from "react";
import { Upload, File } from "lucide-react";
import { ImagePreview } from "../ReuseImagePreview";
import { MdDelete } from "react-icons/md";

export interface FileWithPreview {
    file: File;
    preview: string;
}

interface FileUploadProps {
    value?: FileWithPreview[];
    onChange: (files: FileWithPreview[]) => void;
    maxFiles?: number;
    accept?: string;
    className?: string;
    "aria-invalid"?: boolean;
}

export const FileUpload = ({
    value = [],
    onChange,
    maxFiles = 5,
    accept = "image/*",
    className = "",
}: FileUploadProps) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const addFiles = (files: File[]) => {
        if (!files.length) return;
        // If files exceed the max limit, show alert
        if (value.length + files.length > maxFiles) {
            alert(`Maximum ${maxFiles} files allowed`);
            return;
        }
        const newFiles: FileWithPreview[] = files.map(file => ({
            file,
            preview: URL.createObjectURL(file),
        }));
        onChange([...value, ...newFiles]);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        addFiles(Array.from(e.target.files || []));
        // Reset input value to allow selecting the same file again
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    // The box says "drag and drop": accept dropped files of the allowed types.
    const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const allowed = accept.split(",").map((a) => a.trim()).filter(Boolean);
        const ok = (f: File) =>
            !allowed.length ||
            allowed.some((a) => (a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : a.startsWith(".") ? f.name.toLowerCase().endsWith(a.toLowerCase()) : f.type === a));
        addFiles(Array.from(e.dataTransfer.files || []).filter(ok));
    };

    const removeFile = (index: number) => {
        const newFiles = [...value];
        // Clean up the object URL to prevent memory leaks
        URL.revokeObjectURL(newFiles[index].preview);
        newFiles.splice(index, 1);
        onChange(newFiles); // Update the value in react-hook-form
    };

    const isImage = (filename: string) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(filename);

    const handleClick = () => {
        if (inputRef.current) {
            inputRef.current.click();
        }
    };

    return (
        <div className={`space-y-4 ${className}`}>
            {/* Upload Button */}
            <button
                type="button"
                onClick={handleClick}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-secondary-color bg-base-color/5 p-6 cursor-pointer hover:bg-base-color/10 transition-colors"
            >
                <Upload className="size-8 mb-2 placeholder:text-base-color/50!" />
                <p className="text-sm placeholder:text-base-color/50!">
                    Click to upload or drag and drop
                </p>
                <p className="text-xs placeholder:text-base-color/50! mt-1">
                    {value.length}/{maxFiles} files uploaded
                </p>
            </button>

            {/* Hidden Input */}
            <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept={accept}
                multiple={maxFiles > 1}

            />

            {/* Preview Grid */}
            {value.length > 0 && (
                <div className="flex gap-4">
                    {value.map((item, index) => (
                        <div
                            key={index}
                            className="relative p-2 group rounded-md border border-secondary-color bg-base-color/5 overflow-hidden w-fit flex items-center justify-center gap-2"
                        >
                            {/* Preview */}
                            <div className="flex items-center justify-center">
                                {isImage(item.file.name) ? (
                                    <ImagePreview
                                        src={item.preview}
                                        alt={item.file.name}
                                        className="w-10 h-10 object-cover"
                                    />
                                ) : (
                                    <File className="size-12 placeholder:text-base-color/50!" />
                                )}
                            </div>

                            {/* File Info */}
                            <div className="">
                                <p className="text-xs font-medium truncate" title={item.file.name}>
                                    {item.file.name?.slice(0, 40)}
                                </p>
                                <p className="text-xs placeholder:text-base-color/50!">
                                    {(item.file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>

                            {/* Remove Button */}

                            <MdDelete onClick={(e) => {
                                e.stopPropagation();
                                removeFile(index);
                            }}
                                className="size-4 text-error opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
