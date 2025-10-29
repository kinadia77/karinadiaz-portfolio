import React, { useEffect } from "react";
import "./App.css";
import { FaLaptopCode, FaCogs, FaMobileAlt } from "react-icons/fa";

function App() {
    useEffect(() => {
        // Smooth scrolling and header behavior
        const links = document.querySelectorAll('a[href^="#"]');
        const smoothScroll = (e) => {
            e.preventDefault();
            const target = document.querySelector(e.currentTarget.getAttribute("href"));
            if (target) target.scrollIntoView({ behavior: "smooth" });
        };
        links.forEach((link) => link.addEventListener("click", smoothScroll));

        const header = document.querySelector(".header");
        let lastY = window.scrollY;
        const handleScroll = () => {
            if (window.scrollY > 60) header.classList.add("scrolled");
            else header.classList.remove("scrolled");

            if (window.scrollY > lastY) header.classList.add("hidden");
            else header.classList.remove("hidden");
            lastY = window.scrollY;
        };

        window.addEventListener("scroll", handleScroll);
        return () => {
            links.forEach((link) => link.removeEventListener("click", smoothScroll));
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <div className="App">
            {/* ===== Header ===== */}
            <header className="header">
                <div className="logo">Karina Díaz</div>
                <nav>
                    <a href="#about">About</a>
                    <a href="#services">Services</a>
                    <a href="#projects">Projects</a>
                    <a href="#contact">Contact</a>
                </nav>
            </header>

            {/* ===== Hero ===== */}
            <section className="hero" id="hero">
                <h1>Frontend Developer</h1>
                <p>
                    I design and build modern, elegant, and innovative web experiences.
                    My goal is to craft interfaces that inspire trust, perform beautifully,
                    and deliver a seamless user experience.
                </p>
            </section>

            {/* ===== About ===== */}
            <section id="about">
                <h2>About Me</h2>
                <p>
                    I'm a frontend developer specialized in creating websites, interactive applications,
                    and smart automation tools. My work combines solid technical foundations
                    with a refined aesthetic sense.
                    I’m passionate about turning complex ideas into digital experiences
                    that are simple, accessible, and meaningful — using technologies like
                    React, JavaScript, and Python.
                    I believe technology should be powerful, beautiful, and human at the same time.
                </p>
            </section>

            {/* ===== Services ===== */}
            <section id="services">
                <h2>Services</h2>
                <div className="odido-cards">
                    <div className="odido-card">
                        <div className="odido-icon">
                            <FaLaptopCode />
                        </div>
                        <div className="content">
                            <h3>Web Development</h3>
                            <p>
                                I create modern, fast, and responsive websites designed
                                to deliver a professional and engaging experience on any device.
                            </p>
                            <button className="odido-btn">Learn more →</button>
                        </div>
                    </div>

                    <div className="odido-card">
                        <div className="odido-icon">
                            <FaCogs />
                        </div>
                        <div className="content">
                            <h3>Automation</h3>
                            <p>
                                I build automated workflows with Python and JavaScript
                                to optimize processes, save time, and boost productivity.
                            </p>
                            <button className="odido-btn">View example →</button>
                        </div>
                    </div>

                    <div className="odido-card">
                        <div className="odido-icon">
                            <FaMobileAlt />
                        </div>
                        <div className="content">
                            <h3>React Applications</h3>
                            <p>
                                I develop dynamic, scalable React interfaces
                                with modern architecture and intuitive design.
                            </p>
                            <button className="odido-btn">View demo →</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== Projects ===== */}
            <section id="projects">
                <h2>Recent Projects</h2>
                <div className="odido-cards">
                    <div className="odido-card">
                        <div className="odido-icon"></div>
                        <div className="content">
                            <h3>Professional Landing Page</h3>
                            <p>
                                A modern landing page designed to maximize conversions and brand impact.
                                Built with modular structure, smooth animations, and SEO optimization —
                                perfect for companies looking to elevate their digital presence.
                            </p>
                            <button className="odido-btn">View project →</button>
                        </div>
                    </div>

                    <div className="odido-card">
                        <div className="odido-icon"></div>
                        <div className="content">
                            <h3>Interactive Dashboard</h3>
                            <p>
                                A real-time data visualization dashboard built with React and dynamic APIs,
                                designed for clarity, efficiency, and a smooth user experience.
                            </p>
                            <button className="odido-btn">Explore →</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== Footer ===== */}
            <footer className="footer" id="contact">
                <p>© {new Date().getFullYear()} Karina Díaz — All rights reserved.</p>
                <div>
                    <a href="https://github.com/YOUR_GITHUB_USERNAME" target="_blank" rel="noopener noreferrer">
                        GitHub
                    </a>
                    {" · "}
                    <a href="https://linkedin.com/in/YOUR_LINKEDIN_PROFILE" target="_blank" rel="noopener noreferrer">
                        LinkedIn
                    </a>
                    {" · "}
                    <a href="mailto:karina.diaz.dev@gmail.com">Email</a>
                </div>
            </footer>
        </div>
    );
}

export default App;


