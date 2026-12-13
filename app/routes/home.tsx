import Navbar from "~/Components/Navbar";
import type { Route } from "./+types/home";
import { resumes } from "~/Constants";
import { ResumeCard } from "~/Components/ResumeCard";
import { useNavigate } from "react-router"
import { useEffect, useState } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind" },
    { name: "description", content: "ai resume analysis for dream job!" },
  ];
}

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    
  },[])

  return (
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      <Navbar  buttonText="Upload Resume" linkTo="/upload" />
      
      <section className="main-section">
        <div className="page-heading py-16">
          <h1>Track your Applications & Resume Rating</h1>
          <h2>Review your submits and check AI powered feedback</h2>
        </div>
        {resumes.length > 0 && (
          <div className="resumes-section">
            {resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume}></ResumeCard>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
