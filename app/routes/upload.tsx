import React, { useState, type FormEvent } from "react";
import Navbar from "~/Components/Navbar";
import FileUploader from "~/Components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/util";
import {prepareInstructions} from "~/Constants";
import {saveDemoResume} from "~/lib/demoStorage";

export const meta = () => ([
    { title: "Resumind | Upload" },
    { name: "description", content: "Upload your Resume" },
])

const Upload = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isStatus, setIsStatus] = useState('');
    const [file, setFile] = useState<File | null>();
    const navigate = useNavigate();

    const {isLoading, ai, kv, auth, fs} = usePuterStore()

    const handleOnFileSelect = (file: File | null)=> {
       setFile(file);
    }

    const handleAnalyze = async ({companyName, jobTitle, jobDescription, file} : {companyName: string, jobTitle: string, jobDescription: string, file: File}) => {
        setIsProcessing(true);
        setIsStatus('Converting to Image...');
        const imageFile = await convertPdfToImage(file)
        if (!imageFile.file) {
            setIsStatus(imageFile.error ?? 'Error: failed to convert PDF to image');
            setIsProcessing(false);
            return;
        }

        const uuid = generateUUID();
        try {
            setIsStatus('Uploading to Puter...');
            const uploadFile = await fs.upload([file]);
            if (!uploadFile) throw new Error('Puter file upload failed');

            const uploadPreview = await fs.upload([imageFile.file]);
            if (!uploadPreview) throw new Error('Puter preview upload failed');

            setIsStatus('Analyzing resume with Puter...');
            const analysis = await ai.feedback(
                uploadFile.path,
                prepareInstructions({ jobTitle, jobDescription })
            );
            if (!analysis) throw new Error('Puter analysis failed');
            const feedbackText = typeof analysis.message.content === 'string'
                ? analysis.message.content
                : analysis.message.content[0]?.text ?? 'Analysis completed.';
            const data = {
                id: uuid, resumePath: uploadFile.path, imagePath: uploadPreview.path,
                companyName, jobTitle, jobDescription, feedback: feedbackText,
            };
            await kv.set(`resume:${uuid}`, JSON.stringify(data));
        } catch (error) {
            console.warn('Puter unavailable; saving this resume in local demo mode.', error);
            setIsStatus('Puter is unavailable. Saving a local demo so you can test...');
            try {
                await saveDemoResume(uuid, {
                    resume: file,
                    preview: imageFile.file,
                    fileName: file.name,
                    companyName,
                    jobTitle,
                    jobDescription,
                    feedback: 'Demo mode: Puter quota prevented AI analysis. The uploaded resume and preview are stored locally in this browser.',
                });
            } catch (storageError) {
                setIsStatus(storageError instanceof Error ? storageError.message : 'Could not save local demo');
                setIsProcessing(false);
                return;
            }
        }
        setIsStatus('Ready. Opening resume...');
        navigate(`/resume/${uuid}`);
    }

    const HandleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if(!form) return;
        const formData = new FormData(form);

        const companyName = formData.get('companyName') as string;
        const jobTitle = formData.get('jobTitle') as string;
        const jobDescription = formData.get('jobDescription') as string;

        if(!file) {
            setIsStatus('Please select a PDF resume first.');
            return;
        }
        handleAnalyze({
            companyName,
            jobTitle,
            jobDescription,
            file
        });
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar />
            <section className="main-section">
                <div className="page-heading py-16">
                   <h1>Smart feedback for your Dream Job</h1>
                    {isProcessing ? (
                        <>
                            <h2>{isStatus}</h2>
                            <img src="/images/resume-scan.gif" className='w-full' alt="Scaning"/>
                        </>
                    ): (
                        <h2>Drop your resume for an ATS score and improvement tips.</h2>
                    )}
                    {!isProcessing && (
                        <form id="upload-form" onSubmit={HandleSubmit} className="flex flex-col gap-4 mt-8">
                            <div className="form-div">
                                <label htmlFor="companyName">Company Name</label>
                                <input type="text" placeholder="Company Name" name="companyName" id="companyName" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-title">Job Title</label>
                                <input type="text" placeholder="Job Title" name="jobTitle" id="jobTitle" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-description">Job Description</label>
                                <textarea
                                    rows={5}
                                    placeholder="Write a clear & concise job description with responsibilities & expectations"
                                    name="jobDescription"
                                    id="jobDescription" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="uploader">Upload Resume</label>
                                <FileUploader onFileSelect={handleOnFileSelect} />
                            </div>

                            <button className="primary-button" type='submit'>Analyze Resume</button>
                        </form>
                    )}
                </div>
            </section>
        </main>
    )
}
export default Upload

