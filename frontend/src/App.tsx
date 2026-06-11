import { useEffect, useState } from "react";
import heroImg from "./assets/hero.png";
import "./App.css";

type Job = {
  id: string;
  slug: string;
  title: string;
  company: {
    name: string;
  };
  location: {
    raw: string | null;
    city: string | null;
    region: string | null;
    country: string | null;
  };
  remote: boolean;
  workplace_type: string;
  url: string;
  tags: string[];
  tags_normalized: string[];
  job_types: string[];
  job_types_normalized: string[];
  description: string;
  created_at: {
    unix: number;
    iso_utc: string;
  };
};

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch("http://localhost:3000/jobs");
        const data = (await response.json()) as {
          success: boolean;
          data: Job[];
        };
        if (data.success) {
          setJobs(data.data);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    };

    fetchJobs();
  }, []);

  return (
    <>
      <section id="jobs-board">
        <div className="container">
          <div className="left">
            <h1>Welcome to the Job Board</h1>
            <p>
              Discover your next opportunity with us. Explore a wide range of
              job listings and find the perfect fit for your career.
            </p>
          </div>
          <div className="right">
            <img src={heroImg} alt="Job Board" />
          </div>
          <div className="jobs-list">
            {jobs && jobs.length > 0 ? (
              jobs.map((job: Job) => (
                <div key={job.id} className="job-item">
                  <h2 className="job-title">{job.title}</h2>
                  <p className="job-description">{job.description}</p>
                </div>
              ))
            ) : (
              <p>No jobs available.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default App;
