import React, {useCallback} from "react";
import {useDropzone} from "react-dropzone";
import { useState } from "react";

interface FileUploaderProps {
    onFileSelect?: (file: File | null) => void;
}
const FileUploader = ({ onFileSelect } : FileUploaderProps ) => {
    const [file, setFile] = useState();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0] || null;
        onFileSelect?.(file)
    },[onFileSelect]);

    const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop});

    return (
        <div className='w-full gradient-border' {...getRootProps()}>
            <input {...getInputProps()} />
            <div className="mx-auto w-16 h-16 flex items-center justify-center">
                <img src="/icons/info.svg" className="size-20" alt="upload"/>
            </div>
            {file ? (
                <div>

                </div>
            ) : (
                <div>
                    <p className='text-lg text-gray-500'>
                        <span className='font-semibold'>Click to Upload </span>
                         Or Drag and drop
                    </p>
                    <p>PDF, PNG or JPG (max: 10 MB)</p>
                </div>
            )}
        </div>
    )
}
export default FileUploader
