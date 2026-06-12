/**
 * Hook for project detail data
 * Provides extended descriptions, tags, and detailed information
 */

import { useMemo } from "react";
import type { Project, ProjectDetails } from "../../_types/project.types";

/**
 * Gets extended description for a project
 */
export function getExtendedDescription(project: Project): string {
  const descriptions: Record<string, string> = {
    "1": "EcoTech Solutions is revolutionizing the renewable energy sector with breakthrough solar panel technology that increases efficiency by 40% compared to traditional panels. Our innovative design uses advanced materials and smart tracking systems to maximize energy capture throughout the day. With a proven prototype and strong market demand, we're positioned to become a leader in sustainable energy solutions. Our team combines decades of engineering expertise with a passion for environmental impact, making clean energy more accessible and affordable for businesses and homeowners worldwide.",
    "2": "HealthAI Diagnostics leverages cutting-edge artificial intelligence to transform early disease detection and medical diagnostics. Our platform analyzes medical imaging, lab results, and patient data with unprecedented accuracy, helping healthcare providers identify conditions at their earliest stages when treatment is most effective. By combining machine learning algorithms with clinical expertise, we're making advanced diagnostic capabilities available to healthcare facilities of all sizes. Our technology has already shown promising results in pilot programs, demonstrating significant improvements in detection rates and patient outcomes.",
    "3": "FoodWaste Zero addresses the critical issue of food waste by creating a seamless connection between restaurants, grocery stores, and food banks. Our mobile platform enables businesses to quickly donate surplus food while helping food banks efficiently distribute resources to those in need. With real-time inventory tracking and automated matching algorithms, we're reducing food waste while fighting hunger in communities across the country. Our impact-driven approach has already diverted thousands of pounds of food from landfills, creating both environmental and social value.",
    "4": "QuantumSecure is developing next-generation cybersecurity solutions using quantum encryption technology. Our platform provides enterprise-grade security that's virtually unbreakable, protecting sensitive data from even the most sophisticated cyber threats. With growing concerns about data breaches and cyber attacks, our technology addresses a critical need in the digital economy. We're working with leading technology companies to implement our solutions and establish ourselves as the gold standard in quantum cybersecurity.",
    "5": "Samarkand Ceramics Studio revives the centuries-old glazing traditions of Samarkand with a modern minimalist twist. Five master potters hand-throw and hand-glaze every plate, bowl, and tea set using locally sourced clay and mineral glazes mixed from historical recipes. This campaign funds a larger kiln, a small showroom near Registan, and the first full production run of our signature tableware collection. Each piece carries the maker's stamp, and every production batch is fired in small series so no two pieces are ever identical.",
    "7": "EduLearn VR transforms online education through an interactive virtual reality platform that makes complex subjects accessible and engaging. Our adaptive learning technology personalizes content delivery based on each student's learning style and pace, resulting in improved comprehension and retention rates. With comprehensive course libraries spanning STEM, business, and creative fields, we're democratizing access to quality education. Our platform serves students, professionals, and lifelong learners, providing flexible learning paths that fit modern lifestyles.",
    "8": "GreenMobility is revolutionizing urban transportation with an electric scooter sharing network designed for modern commuters. Our platform optimizes scooter placement, battery management, and user experience to make sustainable transportation convenient and affordable. By connecting riders with available scooters through our mobile app, we're reducing carbon emissions while providing a fun and efficient way to navigate cities. Our technology has already gained traction in several metropolitan areas, demonstrating strong user adoption and positive environmental impact.",
  };
  return (
    descriptions[project.id] ||
    project.shortDescription +
      " This innovative solution addresses critical market needs through cutting-edge technology and strategic partnerships, positioning itself as a leader in its industry with strong growth potential and scalable business model."
  );
}

/**
 * Gets project tags
 */
export function getProjectTags(project: Project): string[] {
  const tagsMap: Record<string, string[]> = {
    "1": ["Clean Energy", "Technology", "Sustainability"],
    "2": ["Healthcare", "AI", "Medical"],
    "3": ["Social Impact", "Food", "Sustainability"],
    "4": ["Cybersecurity", "Technology", "Enterprise"],
    "5": ["Handcraft", "Ceramics", "Local Heritage"],
    "7": ["Education", "Technology", "E-Learning"],
    "8": ["Transportation", "Sustainability", "Technology"],
  };
  return tagsMap[project.id] || [project.tags?.[0] || ""];
}

/**
 * Gets additional project details
 */
export function getProjectDetails(project: Project): ProjectDetails {
  const detailsMap: Record<string, ProjectDetails> = {
    "1": {
      problem:
        "Traditional solar panels are inefficient and expensive, limiting adoption of renewable energy. Current technology only captures 15-20% of available solar energy, making solar power less competitive with fossil fuels.",
      solution:
        "Our breakthrough solar panel technology increases efficiency by 40% through advanced nanotechnology and smart tracking systems. We've developed proprietary materials that maximize energy capture while reducing manufacturing costs by 30%.",
      market:
        "The global solar panel market is valued at $180 billion and growing at 20% annually. Our target market includes residential homeowners, commercial buildings, and utility-scale solar farms seeking cost-effective renewable energy solutions.",
      traction:
        "We have a working prototype with 40% efficiency verified by independent testing. Pre-orders from 15 commercial clients totaling $2.5M. Partnerships with 3 major solar installation companies. Featured in TechCrunch and Clean Energy Review.",
      team: "Led by Sarah Chen, former CTO at SolarTech with 15 years of experience. Team includes 8 engineers with expertise in materials science, electrical engineering, and solar technology. Advisory board includes industry veterans from Tesla Energy and First Solar.",
      milestones: [
        "Q1 2024: Complete manufacturing facility setup",
        "Q2 2024: Launch commercial production",
        "Q3 2024: Reach 1,000 installations",
        "Q4 2024: Expand to 5 new markets",
      ],
    },
    "2": {
      problem:
        "Early disease detection is critical but current diagnostic methods are slow, expensive, and often miss early-stage conditions. Many diseases are only detected when symptoms become severe, reducing treatment effectiveness.",
      solution:
        "Our AI-powered platform analyzes medical imaging, lab results, and patient data with 95% accuracy, detecting conditions up to 6 months earlier than traditional methods. The system learns from millions of cases and provides instant diagnostic insights.",
      market:
        "The global medical diagnostics market is $70 billion and AI diagnostics is the fastest-growing segment at 40% CAGR. Target customers include hospitals, clinics, and diagnostic centers seeking improved patient outcomes and cost savings.",
      traction:
        "Pilot programs in 3 hospitals showing 30% improvement in early detection rates. FDA approval pending for radiology applications. Partnerships with 2 major healthcare systems. Published research in Nature Medicine.",
      team: "Dr. Michael Rodriguez, MD/PhD with 20 years in medical AI. Team of 12 including data scientists, medical professionals, and software engineers. Advisory board includes leading radiologists and AI researchers from Stanford and Mayo Clinic.",
      milestones: [
        "Q1 2024: FDA approval for radiology module",
        "Q2 2024: Launch in 10 hospitals",
        "Q3 2024: Expand to pathology diagnostics",
        "Q4 2024: Reach 50 healthcare facilities",
      ],
    },
    "3": {
      problem:
        "40% of food produced in the US goes to waste while 1 in 8 Americans face food insecurity. Restaurants and grocery stores struggle to efficiently donate surplus food, and food banks lack real-time inventory visibility.",
      solution:
        "Our mobile platform connects food donors with food banks in real-time. Automated matching algorithms optimize food distribution, reducing waste while fighting hunger. We've created a seamless donation process that takes less than 5 minutes.",
      market:
        "The food waste management market is $50 billion globally. Our platform serves restaurants, grocery stores, and food banks across the US. Target market includes 200,000+ restaurants and 200+ food bank networks.",
      traction:
        "Diverted 500,000+ pounds of food from landfills in 6 months. Active partnerships with 45 restaurants and 8 food bank networks. Featured in Forbes and Food & Wine. Winner of Social Impact Startup Award 2023.",
      team: "Emma Thompson, social entrepreneur with 10 years in food systems. Team of 6 including developers, logistics experts, and community organizers. Advisory board includes executives from Feeding America and food industry leaders.",
      milestones: [
        "Q1 2024: Expand to 3 new cities",
        "Q2 2024: Reach 200 restaurant partners",
        "Q3 2024: Launch grocery store integration",
        "Q4 2024: Serve 1M meals through platform",
      ],
    },
    "4": {
      problem:
        "Cybersecurity threats are evolving faster than traditional encryption can handle. Quantum computing will soon break current encryption methods, putting sensitive data at risk. Companies need quantum-resistant security solutions now.",
      solution:
        "Our quantum encryption platform provides enterprise-grade security that's resistant to both classical and quantum attacks. We use post-quantum cryptographic algorithms that protect data even against future quantum computers.",
      market:
        "The cybersecurity market is $200 billion and quantum security is a $5 billion emerging segment. Target customers include financial institutions, government agencies, healthcare systems, and enterprises handling sensitive data.",
      traction:
        "Pilot deployments with 2 Fortune 500 companies. NIST post-quantum cryptography standards compliance. Partnerships with 3 major cybersecurity vendors. Recognized by Gartner as a Cool Vendor in Security.",
      team: "James Park, former security architect at Microsoft with 18 years in cybersecurity. Team of 15 cryptographers, security engineers, and software developers. Advisory board includes quantum computing experts and former NSA cryptographers.",
      milestones: [
        "Q1 2024: Complete enterprise product launch",
        "Q2 2024: Secure 5 enterprise clients",
        "Q3 2024: Achieve SOC 2 Type II certification",
        "Q4 2024: Expand to government contracts",
      ],
    },
    "5": {
      problem:
        "Traditional Samarkand glazing techniques are disappearing as master potters age out without successors, and authentic handcrafted tableware is being displaced by mass-produced imports. Local artisans lack the kiln capacity and retail presence to turn their craft into a sustainable business.",
      solution:
        "A working studio that pairs five master potters with apprentices, funded by a larger kiln and a small showroom near Registan. Our signature collection applies historical glaze recipes to modern minimalist forms, produced in small numbered batches with full provenance for every piece.",
      market:
        "Uzbekistan's craft and heritage goods market is growing alongside tourism, and demand for authentic, locally made tableware from restaurants, hotels, and collectors consistently exceeds what small workshops can supply. Export interest from design retailers in Europe and Asia adds a second channel.",
      traction:
        "312 backers funded the campaign to 120% of its 6,000,000 UZS goal before the June 2026 deadline. All three reward tiers sold out, two Tashkent restaurants have placed standing orders, and the studio's open-workshop days are booked through summer.",
      team: "Led by Dilnoza Rakhimova, a third-generation ceramicist trained in the Samarkand school. The studio unites five master potters with over 80 years of combined experience, plus two apprentices learning the full cycle from clay preparation to final glaze firing.",
      milestones: [
        "Q3 2026: Install the new kiln and complete the first production run",
        "Q3 2026: Ship all sold-out reward tiers to backers",
        "Q4 2026: Open the showroom near Registan",
        "Q1 2027: Launch the export collection with design retailers",
      ],
    },
    "7": {
      problem:
        "Online education suffers from low engagement and retention rates. Traditional e-learning platforms fail to make complex subjects accessible, leading to poor learning outcomes and high dropout rates.",
      solution:
        "Our VR platform creates immersive educational experiences that increase engagement by 300% and improve retention by 250%. Students can explore historical events, conduct virtual experiments, and interact with 3D models in ways impossible with traditional methods.",
      market:
        "The global EdTech market is $250 billion with VR education growing at 45% CAGR. Target market includes K-12 schools, universities, corporate training, and lifelong learners seeking engaging educational experiences.",
      traction:
        "Used by 50+ schools and 10,000+ students. 4.8/5 average rating from educators. Partnerships with 3 major publishers. Featured in EdTech Magazine and TechCrunch. Winner of Best VR Education Platform 2023.",
      team: "Lisa Wang, former product lead at Coursera with 12 years in EdTech. Team of 20 including VR developers, instructional designers, and educators. Advisory board includes professors from MIT and Stanford's education departments.",
      milestones: [
        "Q1 2024: Launch STEM curriculum library",
        "Q2 2024: Reach 200 schools",
        "Q3 2024: Expand to corporate training",
        "Q4 2024: 50,000+ active learners",
      ],
    },
    "8": {
      problem:
        "Urban transportation is congested, polluting, and expensive. Last-mile connectivity gaps prevent people from using public transit effectively. Current micromobility solutions are unreliable and poorly managed.",
      solution:
        "Our electric scooter network uses IoT sensors and predictive analytics to optimize scooter placement and maintenance. Real-time tracking ensures availability where needed, while smart battery management extends scooter lifespan.",
      market:
        "The global micromobility market is $50 billion and growing at 15% annually. Target market includes urban commuters in cities with 100K+ population. We focus on underserved areas with limited public transit options.",
      traction:
        "Operating in 3 cities with 500+ scooters. 50,000+ rides completed. 4.5/5 user rating. Partnerships with 2 city transit authorities. Featured in Wired and The Verge. Profitable in 2 of 3 markets.",
      team: "David Kim, former operations lead at Lime with 8 years in transportation tech. Team of 12 including engineers, operations managers, and city relations specialists. Advisory board includes urban planning experts and transportation executives.",
      milestones: [
        "Q1 2024: Expand to 5 new cities",
        "Q2 2024: Deploy 2,000 scooters",
        "Q3 2024: Launch bike-sharing integration",
        "Q4 2024: Reach 1M rides",
      ],
    },
  };

  return (
    detailsMap[project.id] || {
      problem:
        "Market inefficiencies and outdated solutions create opportunities for innovation.",
      solution:
        "Our innovative approach addresses these challenges through cutting-edge technology and strategic execution.",
      market:
        "Large and growing market with significant potential for disruption and value creation.",
      traction:
        "Strong early traction with promising results and growing customer base.",
      team: `Experienced team led by ${project.founder} with deep industry expertise and proven track record.`,
      milestones: [
        "Q1 2024: Product launch",
        "Q2 2024: Market expansion",
        "Q3 2024: Scale operations",
        "Q4 2024: Achieve profitability",
      ],
    }
  );
}

/**
 * Hook to get project details data
 */
export function useProjectDetails(project: Project) {
  return useMemo(() => {
    return {
      extendedDescription: getExtendedDescription(project),
      tags: getProjectTags(project),
      details: getProjectDetails(project),
    };
  }, [project]);
}
