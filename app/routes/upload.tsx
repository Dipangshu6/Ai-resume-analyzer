import React, { useState, type FormEvent } from "react";
import Navbar from "~/Components/Navbar";
import FileUploader from "~/Components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/util";
import {prepareInstructions} from "~/Constants";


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

        setIsStatus('Uploading the file...');
        const uploadFile = await fs.upload([file])
        if (!uploadFile) {
            setIsStatus('Error: failed to upload the file');
            setIsProcessing(false);
            return;
        }

        setIsStatus('Converting to Image...');
        const imageFile = await convertPdfToImage(file)
        if (!imageFile.file) {
            setIsStatus(imageFile.error ?? 'Error: failed to convert PDF to image');
            setIsProcessing(false);
            return;
        }

        setIsStatus('Uploading the image...');
        const uploadPdfImage = await fs.upload([imageFile.file]);
        if (!uploadPdfImage) {
            setIsStatus("Failed to upload the image");
            setIsProcessing(false);
            return;
        }

        setIsStatus('Preparing data...');
        const uuid = generateUUID();
        const data = {
            id: uuid,
            resumePath: uploadFile.path,
            imagePath: imageFile.file,
            companyName, jobTitle, jobDescription,
            feedback: ''
        }
        await kv.set(`resume: ${uuid}`, JSON.stringify(data));

        setIsStatus('Analyzing data...')

        const feedback = await ai.feedback(
            uploadFile.path,
            prepareInstructions({ jobTitle, jobDescription })
        )
        if(!feedback) return setIsStatus(`Error: failed to upload the file.`)
        const feedbackText = typeof feedback.message.content === 'string' ? feedback.message.content : feedback.message.content[0].text;
        data.feedback = feedbackText;
        await kv.set(`resume: ${uuid}`, JSON.stringify(data));
        setIsStatus('Analysis completed.Redirecting...')
        console.log(data)
    }

    const HandleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if(!form) return;
        const formData = new FormData(form);

        const companyName = formData.get('companyName') as string;
        const jobTitle = formData.get('jobTitle') as string;
        const jobDescription = formData.get('jobDescription') as string;

        if(!file) return ;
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

