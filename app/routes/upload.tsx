import React, { useState, type FormEvent } from "react";
import Navbar from "~/Components/Navbar";
import FileUploader from "~/Components/FileUploader";
import {useNavigate} from "react-router";
import {convertPdfToImage} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/util";
import {prepareInstructions} from "~/Constants";

export const meta = () => ([
    { title: "Resumind | Upload" },
    { name: "description", content: "Upload your Resume" },
])

const Upload = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isStatus, setIsStatus] = useState('');
    const [file, setFile] = useState<File | null>();
    const navigate = useNavigate();

    const handleOnFileSelect = (file: File | null)=> {
       setFile(file);
    }

    const handleAnalyze = async ({companyName, jobTitle, jobDescription, file} : {companyName: string, jobTitle: string, jobDescription: string, file: File}) => {}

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
            <Navbar buttonText="Back To Home Page" linkTo="/" />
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

