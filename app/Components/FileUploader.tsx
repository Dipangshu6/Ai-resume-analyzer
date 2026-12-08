import React, {useCallback, useState} from "react";
import {useDropzone} from "react-dropzone";
import {formatSize} from "~/lib/util";

interface FileUploaderProps {
    onFileSelect?: (file: File | null) => void;
}
const FileUploader = ({ onFileSelect } : FileUploaderProps ) => {
    const [file, setFile] = useState<File | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0] || null;
        setFile(file);
        onFileSelect?.(file)
    },[onFileSelect]);

    const {getRootProps, getInputProps, isDragActive, acceptedFiles} = useDropzone({
        onDrop,
        multiple: false,
        accept: {'application/pdf': ['.pdf']},
        maxSize: 20 * 1024 * 1024,
    });

    return (
        <div className='w-full gradient-border' {...getRootProps()}>
            <input {...getInputProps()} />

            {file ? (
                    <div className='uploader-selected-file' onClick={(e) => e.stopPropagation()}>
                        <img src="/images/pdf.png" alt="pdf" className='size-16'/>
                        <div className="flex items-center space-x-3">
                            <div className="px-4">
                                <p className="text-sm font-medium text-gray-700 truncate max-w-xs">
                                    {file.name}
                                </p>
                                <p className="text-sm text-gray-600">
                                    {formatSize(file.size)}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="p-2 cursor-pointer"
                            aria-label="Remove selected file"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setFile(null);
                                onFileSelect?.(null);
                            }}
                        >
                            <img src="/icons/cross.svg" className="w-4 h-4" alt="" />
                        </button>
                    </div>
            ) : (
                <div>
                    <div className="mx-auto w-16 mb-2 h-16 flex items-center justify-center">
                        <img src="/icons/info.svg" className="size-20" alt="upload"/>
                    </div>
                    <p className='text-lg text-gray-500'>
                        <span className='font-semibold'>Click to Upload </span>
                         or drag and drop
                    </p>
                    <p className="text-gray-700">PDF, PNG or JPG (max: 10 MB)</p>
                </div>
            )}
        </div>
    )
}
export default FileUploader
