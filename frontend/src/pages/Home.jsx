import React from "react";
import { Link } from "react-router-dom";
import { BookOpenIcon, ChartBarIcon, LightBulbIcon } from "@heroicons/react/24/outline";

const Home = () => {
  const featuresPath = localStorage.getItem("mental-journal-token") ? "/dashboard" : "/login";
  const features = [
    { title: "Write Your Thoughts", icon: BookOpenIcon, desc: "Capture your daily reflections securely." },
    { title: "Track Your Mood", icon: ChartBarIcon, desc: "Monitor emotional trends with visual insights." },
    { title: "Personal Insights", icon: LightBulbIcon, desc: "Gain valuable understanding of your patterns." }
  ];

  return (
    <div className="container py-5 home-page">
      {/* Hero Section */}
      <section className="row align-items-center g-4 g-lg-5">
        <div className="col-12 col-md-6">
          <h1 className="display-3 fw-bold mb-4 text-pink-600">Mental Journal</h1>
          <p className="fs-5 text-secondary mb-4 home-lead">
            Reflect, heal, and grow with a modern journaling experience.
          </p>
          <Link to="/login" className="btn btn-primary btn-lg rounded-3">
            Get Started
          </Link>
        </div>

        {/* Right side abstract visuals */}
        <div className="col-12 col-md-6 d-flex justify-content-center align-items-center">
          <div className="home-art rounded-4 d-flex justify-content-center align-items-center">
          <BookOpenIcon className="text-pink-500 opacity-90" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <div className="row g-3 g-lg-4 mt-4">
        {features.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <Link
              key={idx}
              to={featuresPath}
              className="col-12 col-md-4 text-decoration-none"
            >
              <div className="feature-card h-100 bg-white bg-opacity-75 p-4 p-lg-5 rounded-4 shadow-sm">
              <Icon className="w-12 h-12 text-pink-500 mb-4" />
              <h3 className="text-2xl font-semibold mb-3 text-purple-600">{feature.title}</h3>
              <p className="text-blue-900 text-sm">{feature.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
