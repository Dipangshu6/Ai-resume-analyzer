import {Link, useParams} from "react-router";
import {Fragment, useEffect, useState} from "react";
import {usePuterStore} from "~/lib/puter";
import {getDemoResume} from "~/lib/demoStorage";
import Summary from "~/Components/Summary";
import {Details} from "~/Components/Details";
import Ats from "~/Components/ATS";

export const meta = () => ([
    { title: "Resumind | Resume" },
    { name: "description", content: "Detailed overview of your Resume" },
])
const Resume = () => {

    const { kv, fs } = usePuterStore();
    const { id } = useParams();
    const [imageUrl, setImageUrl] = useState('');
    const [resumeUrl, setResumeUrl] = useState('');
    const [feedback, setFeedback] = useState<feedback | null>(null);
    useEffect(() => {
        const loadResume = async () => {
            if (!id) return;
            let createdUrls: string[] = [];
            try {
                const demoData = await getDemoResume(id);
                if (demoData) {
                    const localResumeUrl = URL.createObjectURL(demoData.resume);
                    const localImageUrl = URL.createObjectURL(demoData.preview);
                    createdUrls = [localResumeUrl, localImageUrl];
                    setResumeUrl(localResumeUrl);
                    setImageUrl(localImageUrl);
                    setFeedback(demoData.feedback);
                } else {
                    const resume = await kv.get(`resume:${id}`);
                    if (!resume) return;
                    const data = JSON.parse(resume);
                    const resumeBlob = await fs.read(data.resumePath);
                    const imageBlob = await fs.read(data.imagePath);
                    if (!resumeBlob || !imageBlob) return;
                    const localResumeUrl = URL.createObjectURL(resumeBlob);
                    const localImageUrl = URL.createObjectURL(imageBlob);
                    createdUrls = [localResumeUrl, localImageUrl];
                    setResumeUrl(localResumeUrl);
                    setImageUrl(localImageUrl);
                    setFeedback(data.feedback);
                }
            } catch (error) {
                console.error('Could not load resume:', error);
            }
            return () => createdUrls.forEach(URL.revokeObjectURL);
        }

        let cleanup: (() => void) | undefined;
        loadResume().then((dispose) => { cleanup = dispose; });
        return () => cleanup?.();
    },[id])

    return (
        <main className="!pt-0">
            <nav className='resume-nav'>
                <Link to='/' className='back-button'>
                    <img src="/icons/back.svg" alt="logo" className="w-2.5 h-2.5" />
                    <span className='text-gray-800 text-sm font-semibold'>Back to Homepage</span>
                </Link>
            </nav>
            <div className='flex flex-row w-full max-lg:flex-col-reverse'>
                <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover h-[100vh] sticky top-0 items-center justify-center">
                    {imageUrl && resumeUrl && (
                        <div className='animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-wxl:h-fit w-fit'>
                            <a href={resumeUrl} target='_blank' rel='noopener noreferrer'>
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-cover rounded-2xl"
                                    title='Resume'
                                />
                            </a>
                        </div>
                    )}
                </section>
                <section className='feedback-section'>
                    <h2 className="text-4xl !text-black font-bold">Resume Review</h2>
                    {!feedback ? (
                        <div className='flex flex-col gap-8 animate-in fade-in duration-1000 '>
                            <Summary feedback={feedback} />
                            <Ats score={feedback.ATS.score || 0} suggestions={feedback.ATS.tips || []} />
                            <Details feedback={feedback} />
                        </div>
                    ) : (
                        <img src='/images/resume-scan-2.gif' alt="Searching" className="w-full" />
                    )}
                </section>
            </div>
        </main>
    )
}
export default Resume
