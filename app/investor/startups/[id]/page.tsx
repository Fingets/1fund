"use client";

import { Icon } from "@/utils/icon-mapping";
import portfolioData from "@/mock/investorPortfolio.json";
import projectsData from "@/mock/projects.json";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { motion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  BarElement,
  ArcElement,
);

// Enhanced growth data for startups
const getStartupGrowthData = (projectId: string) => {
  const growthData: Record<string, any> = {
    "ecotech-solutions": {
      monthlyGrowth: [
        { month: "Jan", users: 1200, revenue: 15000, customers: 45 },
        { month: "Feb", users: 1800, revenue: 22000, customers: 62 },
        { month: "Mar", users: 2500, revenue: 31000, customers: 78 },
        { month: "Apr", users: 3200, revenue: 42000, customers: 95 },
        { month: "May", users: 4100, revenue: 55000, customers: 112 },
        { month: "Jun", users: 5200, revenue: 72000, customers: 135 },
      ],
      financials: {
        currentRevenue: 72000,
        monthlyGrowthRate: 15.2,
        burnRate: 45000,
        runway: 18,
        arr: 864000,
        cac: 350,
        ltv: 4200,
        churnRate: 2.1,
      },
      metrics: {
        activeUsers: 5200,
        newUsersThisMonth: 1100,
        retentionRate: 87.5,
        engagementRate: 68.2,
        nps: 72,
      },
      milestones: [
        { date: "2024-01-15", title: "Seed Round Closed", status: "completed" },
        { date: "2024-03-20", title: "First 1000 Users", status: "completed" },
        { date: "2024-05-10", title: "Product Launch", status: "completed" },
        { date: "2024-07-15", title: "Series A Target", status: "pending" },
        { date: "2024-09-30", title: "10K Users Goal", status: "pending" },
        { date: "2024-12-31", title: "Break Even", status: "pending" },
      ],
      team: [
        {
          name: "Sarah Chen",
          role: "CEO & Founder",
          joined: "2023-01",
          experience: "15 years",
        },
        {
          name: "Michael Zhang",
          role: "CTO",
          joined: "2023-03",
          experience: "12 years",
        },
        {
          name: "Emily Liu",
          role: "Head of Product",
          joined: "2023-05",
          experience: "8 years",
        },
        {
          name: "David Wang",
          role: "Head of Sales",
          joined: "2024-01",
          experience: "10 years",
        },
      ],
      plans: [
        {
          quarter: "Q3 2024",
          goals: [
            "Reach 10,000 active users",
            "Launch enterprise product tier",
            "Expand to 3 new markets (West Coast, Europe)",
            "Achieve $500K ARR",
            "Hire 8 new team members",
          ],
          budget: 180000,
        },
        {
          quarter: "Q4 2024",
          goals: [
            "Close Series A funding ($5M target)",
            "Hire 15 new team members",
            "Establish 5 strategic partnerships",
            "Reach profitability",
            "Launch international expansion",
          ],
          budget: 250000,
        },
        {
          quarter: "Q1 2025",
          goals: [
            "Scale to 25,000 users",
            "Achieve $1.5M ARR",
            "Expand product line",
            "Enter 2 new geographic markets",
          ],
          budget: 320000,
        },
      ],
      risks: [
        {
          type: "Market",
          level: "Low",
          description: "Strong market demand with growing competition",
        },
        {
          type: "Technology",
          level: "Low",
          description: "Proven technology with IP protection",
        },
        {
          type: "Financial",
          level: "Medium",
          description: "Adequate runway but need Series A by Q4",
        },
        {
          type: "Team",
          level: "Low",
          description: "Experienced team with strong track record",
        },
      ],
      market: {
        size: "$180B",
        growth: "20% CAGR",
        position: "Early mover in efficiency segment",
        competitors: 12,
      },
    },
    "healthai-diagnostics": {
      monthlyGrowth: [
        { month: "Jan", users: 800, revenue: 12000, customers: 8 },
        { month: "Feb", users: 1100, revenue: 18000, customers: 12 },
        { month: "Mar", users: 1500, revenue: 25000, customers: 15 },
        { month: "Apr", users: 2000, revenue: 35000, customers: 18 },
        { month: "May", users: 2600, revenue: 48000, customers: 22 },
        { month: "Jun", users: 3400, revenue: 65000, customers: 28 },
      ],
      financials: {
        currentRevenue: 65000,
        monthlyGrowthRate: 18.5,
        burnRate: 52000,
        runway: 14,
        arr: 780000,
        cac: 1200,
        ltv: 15000,
        churnRate: 1.2,
      },
      metrics: {
        activeUsers: 3400,
        newUsersThisMonth: 800,
        retentionRate: 92.3,
        engagementRate: 75.8,
        nps: 78,
      },
      milestones: [
        { date: "2024-02-10", title: "Seed Round Closed", status: "completed" },
        {
          date: "2024-04-15",
          title: "FDA Approval Pending",
          status: "in-progress",
        },
        {
          date: "2024-06-20",
          title: "First 10 Hospitals",
          status: "completed",
        },
        { date: "2024-09-30", title: "FDA Approval", status: "pending" },
        {
          date: "2024-12-31",
          title: "50 Healthcare Facilities",
          status: "pending",
        },
      ],
      team: [
        {
          name: "Dr. Michael Rodriguez",
          role: "CEO & Founder",
          joined: "2023-06",
          experience: "20 years",
        },
        {
          name: "Dr. Jennifer Kim",
          role: "Chief Medical Officer",
          joined: "2023-08",
          experience: "15 years",
        },
        {
          name: "Alex Chen",
          role: "Head of AI",
          joined: "2023-10",
          experience: "12 years",
        },
      ],
      plans: [
        {
          quarter: "Q3 2024",
          goals: [
            "Obtain FDA approval for radiology module",
            "Launch in 10 hospitals",
            "Achieve $1M ARR",
            "Hire 6 medical professionals",
          ],
          budget: 200000,
        },
        {
          quarter: "Q4 2024",
          goals: [
            "Expand to pathology diagnostics",
            "Reach 50 healthcare facilities",
            "Secure 3 major partnerships",
            "Series A preparation",
          ],
          budget: 280000,
        },
      ],
      risks: [
        {
          type: "Regulatory",
          level: "Medium",
          description: "FDA approval pending, expected Q3",
        },
        {
          type: "Market",
          level: "Low",
          description: "High demand, limited competition",
        },
        {
          type: "Financial",
          level: "Medium",
          description: "Long sales cycles require patience",
        },
      ],
      market: {
        size: "$70B",
        growth: "40% CAGR",
        position: "Leading AI diagnostics platform",
        competitors: 8,
      },
    },
    "foodwaste-zero": {
      monthlyGrowth: [
        { month: "Jan", users: 2500, revenue: 8000, customers: 35 },
        { month: "Feb", users: 3200, revenue: 12000, customers: 48 },
        { month: "Mar", users: 4100, revenue: 18000, customers: 62 },
        { month: "Apr", users: 5200, revenue: 25000, customers: 78 },
        { month: "May", users: 6500, revenue: 35000, customers: 95 },
        { month: "Jun", users: 8200, revenue: 48000, customers: 118 },
      ],
      financials: {
        currentRevenue: 48000,
        monthlyGrowthRate: 22.3,
        burnRate: 38000,
        runway: 20,
        arr: 576000,
        cac: 120,
        ltv: 1800,
        churnRate: 3.5,
      },
      metrics: {
        activeUsers: 8200,
        newUsersThisMonth: 1700,
        retentionRate: 82.1,
        engagementRate: 71.5,
        nps: 68,
      },
      milestones: [
        { date: "2024-03-05", title: "Seed Round Closed", status: "completed" },
        {
          date: "2024-04-20",
          title: "50 Restaurant Partners",
          status: "completed",
        },
        { date: "2024-06-15", title: "100K Meals Served", status: "completed" },
        {
          date: "2024-09-30",
          title: "200 Restaurant Partners",
          status: "pending",
        },
        { date: "2024-12-31", title: "1M Meals Served", status: "pending" },
      ],
      team: [
        {
          name: "Emma Thompson",
          role: "CEO & Founder",
          joined: "2023-02",
          experience: "10 years",
        },
        {
          name: "James Wilson",
          role: "CTO",
          joined: "2023-04",
          experience: "8 years",
        },
        {
          name: "Maria Garcia",
          role: "Head of Operations",
          joined: "2023-06",
          experience: "12 years",
        },
      ],
      plans: [
        {
          quarter: "Q3 2024",
          goals: [
            "Expand to 3 new cities",
            "Reach 200 restaurant partners",
            "Launch grocery store integration",
            "Achieve $600K ARR",
          ],
          budget: 150000,
        },
        {
          quarter: "Q4 2024",
          goals: [
            "Serve 1M meals through platform",
            "Establish 5 food bank partnerships",
            "Launch mobile app v2.0",
            "Series A preparation",
          ],
          budget: 200000,
        },
      ],
      risks: [
        {
          type: "Market",
          level: "Low",
          description: "Strong social impact mission with growing support",
        },
        {
          type: "Operational",
          level: "Medium",
          description: "Logistics complexity requires careful scaling",
        },
        {
          type: "Financial",
          level: "Low",
          description: "Good unit economics with sustainable model",
        },
      ],
      market: {
        size: "$50B",
        growth: "15% CAGR",
        position: "Leading food waste reduction platform",
        competitors: 6,
      },
    },
    quantumsecure: {
      monthlyGrowth: [
        { month: "Jan", users: 15, revenue: 45000, customers: 3 },
        { month: "Feb", users: 18, revenue: 52000, customers: 4 },
        { month: "Mar", users: 22, revenue: 65000, customers: 5 },
        { month: "Apr", users: 28, revenue: 82000, customers: 6 },
        { month: "May", users: 35, revenue: 105000, customers: 8 },
        { month: "Jun", users: 42, revenue: 135000, customers: 10 },
      ],
      financials: {
        currentRevenue: 135000,
        monthlyGrowthRate: 24.8,
        burnRate: 95000,
        runway: 12,
        arr: 1620000,
        cac: 8500,
        ltv: 125000,
        churnRate: 0.5,
      },
      metrics: {
        activeUsers: 42,
        newUsersThisMonth: 7,
        retentionRate: 98.5,
        engagementRate: 89.2,
        nps: 85,
      },
      milestones: [
        { date: "2024-04-20", title: "Series A Closed", status: "completed" },
        {
          date: "2024-05-15",
          title: "First Fortune 500 Client",
          status: "completed",
        },
        {
          date: "2024-07-30",
          title: "SOC 2 Type II Certification",
          status: "pending",
        },
        {
          date: "2024-10-31",
          title: "5 Enterprise Clients",
          status: "pending",
        },
        {
          date: "2024-12-31",
          title: "Government Contracts",
          status: "pending",
        },
      ],
      team: [
        {
          name: "James Park",
          role: "CEO & Founder",
          joined: "2022-08",
          experience: "18 years",
        },
        {
          name: "Dr. Sarah Kim",
          role: "Chief Cryptographer",
          joined: "2022-10",
          experience: "15 years",
        },
        {
          name: "Michael Chen",
          role: "Head of Engineering",
          joined: "2023-01",
          experience: "14 years",
        },
      ],
      plans: [
        {
          quarter: "Q3 2024",
          goals: [
            "Complete enterprise product launch",
            "Secure 5 enterprise clients",
            "Achieve SOC 2 Type II certification",
            "Hire 10 security engineers",
          ],
          budget: 350000,
        },
        {
          quarter: "Q4 2024",
          goals: [
            "Expand to government contracts",
            "Launch quantum key distribution",
            "Establish 3 strategic partnerships",
            "Series B preparation",
          ],
          budget: 450000,
        },
      ],
      risks: [
        {
          type: "Technology",
          level: "Low",
          description: "Cutting-edge technology with strong IP",
        },
        {
          type: "Market",
          level: "Low",
          description: "High demand in enterprise security market",
        },
        {
          type: "Financial",
          level: "Medium",
          description: "Long sales cycles require patience",
        },
      ],
      market: {
        size: "$200B",
        growth: "12% CAGR",
        position: "Pioneer in quantum security",
        competitors: 4,
      },
    },
    "edulearn-vr": {
      monthlyGrowth: [
        { month: "Jan", users: 8500, revenue: 42000, customers: 28 },
        { month: "Feb", users: 10200, revenue: 51000, customers: 34 },
        { month: "Mar", users: 12500, revenue: 62000, customers: 42 },
        { month: "Apr", users: 15200, revenue: 76000, customers: 51 },
        { month: "May", users: 18500, revenue: 92000, customers: 62 },
        { month: "Jun", users: 22500, revenue: 112000, customers: 75 },
      ],
      financials: {
        currentRevenue: 112000,
        monthlyGrowthRate: 21.7,
        burnRate: 68000,
        runway: 16,
        arr: 1344000,
        cac: 450,
        ltv: 5400,
        churnRate: 2.8,
      },
      metrics: {
        activeUsers: 22500,
        newUsersThisMonth: 4000,
        retentionRate: 85.2,
        engagementRate: 73.6,
        nps: 74,
      },
      milestones: [
        { date: "2023-11-12", title: "Seed Round Closed", status: "completed" },
        {
          date: "2024-01-20",
          title: "50 Schools Onboarded",
          status: "completed",
        },
        {
          date: "2024-04-15",
          title: "10K Active Students",
          status: "completed",
        },
        { date: "2024-09-30", title: "200 Schools", status: "pending" },
        { date: "2024-12-31", title: "50K Active Learners", status: "pending" },
      ],
      team: [
        {
          name: "Lisa Wang",
          role: "CEO & Founder",
          joined: "2023-03",
          experience: "12 years",
        },
        {
          name: "David Park",
          role: "CTO",
          joined: "2023-05",
          experience: "10 years",
        },
        {
          name: "Jennifer Lee",
          role: "Head of Content",
          joined: "2023-07",
          experience: "8 years",
        },
      ],
      plans: [
        {
          quarter: "Q3 2024",
          goals: [
            "Launch STEM curriculum library",
            "Reach 200 schools",
            "Expand to corporate training",
            "Achieve $1.5M ARR",
          ],
          budget: 220000,
        },
        {
          quarter: "Q4 2024",
          goals: [
            "50,000+ active learners",
            "Launch international markets",
            "Partnership with 3 major publishers",
            "Series A preparation",
          ],
          budget: 280000,
        },
      ],
      risks: [
        {
          type: "Market",
          level: "Low",
          description: "Strong demand in EdTech sector",
        },
        {
          type: "Technology",
          level: "Low",
          description: "Proven VR platform with good reviews",
        },
        {
          type: "Financial",
          level: "Low",
          description: "Strong growth with good unit economics",
        },
      ],
      market: {
        size: "$250B",
        growth: "45% CAGR",
        position: "Leading VR education platform",
        competitors: 10,
      },
    },
    greenmobility: {
      monthlyGrowth: [
        { month: "Jan", users: 3200, revenue: 18000, customers: 1200 },
        { month: "Feb", users: 4100, revenue: 24000, customers: 1550 },
        { month: "Mar", users: 5200, revenue: 31000, customers: 1950 },
        { month: "Apr", users: 6500, revenue: 39000, customers: 2450 },
        { month: "May", users: 8100, revenue: 48000, customers: 3050 },
        { month: "Jun", users: 10200, revenue: 61000, customers: 3850 },
      ],
      financials: {
        currentRevenue: 61000,
        monthlyGrowthRate: 27.1,
        burnRate: 42000,
        runway: 19,
        arr: 732000,
        cac: 25,
        ltv: 180,
        churnRate: 8.2,
      },
      metrics: {
        activeUsers: 10200,
        newUsersThisMonth: 2100,
        retentionRate: 76.8,
        engagementRate: 65.4,
        nps: 66,
      },
      milestones: [
        { date: "2024-05-08", title: "Pre-Seed Closed", status: "completed" },
        { date: "2024-06-15", title: "3 Cities Launched", status: "completed" },
        {
          date: "2024-07-20",
          title: "50K Rides Completed",
          status: "completed",
        },
        { date: "2024-10-31", title: "5 New Cities", status: "pending" },
        { date: "2024-12-31", title: "1M Rides", status: "pending" },
      ],
      team: [
        {
          name: "David Kim",
          role: "CEO & Founder",
          joined: "2023-09",
          experience: "8 years",
        },
        {
          name: "Rachel Park",
          role: "COO",
          joined: "2023-11",
          experience: "10 years",
        },
        {
          name: "Tom Wilson",
          role: "Head of Engineering",
          joined: "2024-01",
          experience: "9 years",
        },
      ],
      plans: [
        {
          quarter: "Q3 2024",
          goals: [
            "Expand to 5 new cities",
            "Deploy 2,000 scooters",
            "Achieve 100K rides/month",
            "Reach profitability in 3 markets",
          ],
          budget: 180000,
        },
        {
          quarter: "Q4 2024",
          goals: [
            "Launch bike-sharing integration",
            "Reach 1M total rides",
            "Establish city partnerships",
            "Seed round preparation",
          ],
          budget: 240000,
        },
      ],
      risks: [
        {
          type: "Regulatory",
          level: "Medium",
          description: "City regulations vary, need careful navigation",
        },
        {
          type: "Operational",
          level: "Medium",
          description: "Fleet management requires efficient operations",
        },
        {
          type: "Market",
          level: "Low",
          description: "Strong demand for sustainable transportation",
        },
      ],
      market: {
        size: "$50B",
        growth: "15% CAGR",
        position: "Growing micromobility player",
        competitors: 15,
      },
    },
  };

  // Map numeric IDs to slugs
  const idToSlugMap: Record<string, string> = {
    "1": "ecotech-solutions",
    "2": "healthai-diagnostics",
    "3": "foodwaste-zero",
    "4": "quantumsecure",
    "5": "edulearn-vr",
    "6": "greenmobility",
  };

  // Default data for other projects
  const defaultData = growthData["ecotech-solutions"];

  // Find project to get its name/ID
  const project = projectsData.find(
    (p: any) =>
      p.id === projectId ||
      p.name.toLowerCase().replace(/\s+/g, "-") === projectId,
  );

  if (!project) return defaultData;

  // Try to match by project name (converted to slug), numeric ID, or direct slug
  const projectSlug = project.name.toLowerCase().replace(/\s+/g, "-");
  const slugFromId = idToSlugMap[project.id] || projectSlug;
  const matched =
    growthData[slugFromId] ||
    growthData[projectSlug] ||
    growthData[project.id] ||
    defaultData;

  return matched;
};

export default function StartupDetailsPage() {
  const params = useParams();
  const projectId = params?.id as string;
  const projects = projectsData as any[];

  // Map numeric IDs to project names for matching
  const projectIdToNameMap: Record<string, string> = {
    "1": "EcoTech Solutions",
    "2": "HealthAI Diagnostics",
    "3": "FoodWaste Zero",
    "4": "QuantumSecure",
    "5": "EduLearn VR",
    "6": "GreenMobility",
  };

  // Find project by matching ID or name
  const project = projects.find(
    (p) =>
      p.id === projectId ||
      p.name.toLowerCase().replace(/\s+/g, "-") === projectId ||
      (projectIdToNameMap[projectId] &&
        p.name === projectIdToNameMap[projectId]),
  );

  const portfolioItem = portfolioData.portfolio.find(
    (item) => item.id === project?.id || item.projectName === project?.name,
  );

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-[var(--foreground)] mb-4">
          Startup Not Found
        </h2>
        <Link
          href="/investor/history"
          className="text-[var(--accent)] hover:underline"
        >
          ← Back to Investment History
        </Link>
      </div>
    );
  }

  const growthData = getStartupGrowthData(projectId);
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  // Growth Chart Data
  const growthChartData = useMemo(() => {
    const fg =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#000000";

    return {
      labels: growthData.monthlyGrowth.map((item: any) => item.month),
      datasets: [
        {
          label: "Users",
          data: growthData.monthlyGrowth.map((item: any) => item.users),
          borderColor: "#90CAF9",
          backgroundColor: "#E3F2FD",
          tension: 0.4,
          yAxisID: "y",
        },
        {
          label: "Revenue",
          data: growthData.monthlyGrowth.map((item: any) => item.revenue),
          borderColor: "#A5D6A7",
          backgroundColor: "#E8F5E9",
          tension: 0.4,
          yAxisID: "y1",
        },
      ],
    };
  }, [growthData]);

  // Revenue Chart Data
  const revenueChartData = useMemo(() => {
    return {
      labels: growthData.monthlyGrowth.map((item: any) => item.month),
      datasets: [
        {
          label: "Monthly Revenue",
          data: growthData.monthlyGrowth.map((item: any) => item.revenue),
          backgroundColor: "#90CAF9",
          borderColor: "#64B5F6",
          borderWidth: 2,
        },
      ],
    };
  }, [growthData]);

  // Customer Growth Chart
  const customerChartData = useMemo(() => {
    return {
      labels: growthData.monthlyGrowth.map((item: any) => item.month),
      datasets: [
        {
          label: "Customers",
          data: growthData.monthlyGrowth.map((item: any) => item.customers),
          backgroundColor: "#A5D6A7",
          borderColor: "#81C784",
          borderWidth: 2,
        },
      ],
    };
  }, [growthData]);

  const growthChartOptions = useMemo(() => {
    const fg =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#000000";

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "top" as const,
          labels: { color: fg, font: { size: 11 } },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: fg, font: { size: 11 } },
        },
        y: {
          type: "linear" as const,
          display: true,
          position: "left" as const,
          grid: { color: `${fg}10` },
          ticks: { color: fg, font: { size: 11 } },
          title: {
            display: true,
            text: "Users",
            color: fg,
            font: { size: 11 },
          },
        },
        y1: {
          type: "linear" as const,
          display: true,
          position: "right" as const,
          grid: { drawOnChartArea: false },
          ticks: {
            color: fg,
            font: { size: 11 },
            callback: function (value: any) {
              return `$${(value / 1000).toFixed(0)}k`;
            },
          },
          title: {
            display: true,
            text: "Revenue",
            color: fg,
            font: { size: 11 },
          },
        },
      },
    };
  }, []);

  const barChartOptions = useMemo(() => {
    const fg =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#000000";

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: fg, font: { size: 11 } },
        },
        y: {
          grid: { color: `${fg}10` },
          ticks: { color: fg, font: { size: 11 } },
        },
      },
    };
  }, []);

  // Calculate ROI if portfolio item exists
  const estimatedValuation = portfolioItem
    ? portfolioItem.investedAmount / (portfolioItem.equityOwned / 100)
    : 0;
  const currentValuation = estimatedValuation * 1.35; // 35% growth assumption
  const roi = portfolioItem
    ? ((currentValuation - estimatedValuation) / estimatedValuation) * 100
    : 0;

  // Get project tags
  const getProjectTags = (project: any): string[] => {
    const tagsMap: Record<string, string[]> = {
      "1": ["Clean Energy", "Technology", "Sustainability"],
      "2": ["Healthcare", "AI", "Medical"],
      "3": ["Social Impact", "Food", "Sustainability"],
      "4": ["Cybersecurity", "Technology", "Enterprise"],
      "5": ["Education", "Technology", "E-Learning"],
      "6": ["Transportation", "Sustainability", "Technology"],
    };
    return tagsMap[project.id] || [project.category];
  };

  const tags = getProjectTags(project);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-6">
        <Link
          href="/investor/history"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] hover:border-[var(--accent)] transition-colors"
        >
          <Icon name="left-arrow" size={12} />
          Back to Investment History
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          {/* Title and Investment Card in same row */}
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] underline decoration-2 underline-offset-4">
                {project.name}
              </h1>
            </div>
            {portfolioItem && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] min-w-[180px] shadow-sm"
              >
                <div className="text-xs text-[var(--muted)] mb-1">
                  Your Investment
                </div>
                <div className="text-xl font-bold text-[var(--foreground)] mb-1">
                  {formatCurrency(portfolioItem.investedAmount)}
                </div>
                <div className="text-xs text-[var(--muted)] mb-2">
                  {portfolioItem.equityOwned}% equity
                </div>
                <div className="pt-2 border-t border-[var(--border)]">
                  <div className="text-xs text-[var(--muted)] mb-0.5">
                    Estimated ROI
                  </div>
                  <div className="text-base font-semibold text-green-600 dark:text-green-400">
                    +{roi.toFixed(1)}%
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="bg-[var(--background)] text-[var(--foreground)] px-3 py-1.5 rounded-lg text-xs font-normal border border-[var(--border)]"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Description */}
          <p className="text-base text-[var(--foreground)] max-w-3xl leading-relaxed">
            {project.shortDescription}
          </p>
        </motion.div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">
            Monthly Revenue
          </div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {formatCurrency(growthData.financials.currentRevenue)}
          </div>
          <div className="text-xs text-green-600 dark:text-green-400 mt-1">
            ↑ {growthData.financials.monthlyGrowthRate}% MoM
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Active Users</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {formatNumber(growthData.metrics.activeUsers)}
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">
            +{formatNumber(growthData.metrics.newUsersThisMonth)} this month
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Retention Rate</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {growthData.metrics.retentionRate}%
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">
            Churn: {growthData.financials.churnRate}%
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Runway</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {growthData.financials.runway} months
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">
            Burn: {formatCurrency(growthData.financials.burnRate)}/mo
          </div>
        </motion.div>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Metrics Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
            Growth Trends
          </h3>
          <div className="h-64">
            <Line data={growthChartData} options={growthChartOptions as any} />
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-[var(--muted)]">User Growth</div>
              <div className="font-semibold text-[var(--foreground)]">
                {(
                  (growthData.monthlyGrowth[growthData.monthlyGrowth.length - 1]
                    .users /
                    growthData.monthlyGrowth[0].users -
                    1) *
                  100
                ).toFixed(0)}
                %
              </div>
            </div>
            <div>
              <div className="text-[var(--muted)]">Revenue Growth</div>
              <div className="font-semibold text-[var(--foreground)]">
                {(
                  (growthData.monthlyGrowth[growthData.monthlyGrowth.length - 1]
                    .revenue /
                    growthData.monthlyGrowth[0].revenue -
                    1) *
                  100
                ).toFixed(0)}
                %
              </div>
            </div>
          </div>
        </motion.div>

        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
            Monthly Revenue
          </h3>
          <div className="h-64">
            <Bar data={revenueChartData} options={barChartOptions as any} />
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <div className="text-sm">
              <span className="text-[var(--muted)]">
                Annual Run Rate (ARR):{" "}
              </span>
              <span className="font-semibold text-[var(--foreground)]">
                {formatCurrency(growthData.financials.arr)}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Financial Metrics & Market Position */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Financial Health */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
            Financial Health
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-[var(--muted)]">
                Customer Acquisition Cost
              </span>
              <span className="font-semibold text-[var(--foreground)]">
                {formatCurrency(growthData.financials.cac)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[var(--muted)]">
                Lifetime Value
              </span>
              <span className="font-semibold text-[var(--foreground)]">
                {formatCurrency(growthData.financials.ltv)}
              </span>
            </div>
            <div className="pt-2 border-t border-[var(--border)]">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-[var(--muted)]">
                  LTV:CAC Ratio
                </span>
                <span className="font-semibold text-green-600 dark:text-green-400">
                  {(
                    growthData.financials.ltv / growthData.financials.cac
                  ).toFixed(1)}
                  :1
                </span>
              </div>
              <div className="text-xs text-[var(--muted)]">
                Healthy ratio indicates strong unit economics
              </div>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-[var(--border)]">
              <span className="text-sm text-[var(--muted)]">
                Net Promoter Score
              </span>
              <span className="font-semibold text-[var(--foreground)]">
                {growthData.metrics.nps}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Market Position */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
            Market Position
          </h3>
          <div className="space-y-4">
            <div>
              <div className="text-sm text-[var(--muted)] mb-1">
                Market Size
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {growthData.market.size}
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--muted)] mb-1">
                Market Growth
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {growthData.market.growth}
              </div>
            </div>
            <div>
              <div className="text-sm text-[var(--muted)] mb-1">
                Competitive Position
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {growthData.market.position}
              </div>
            </div>
            <div className="pt-2 border-t border-[var(--border)]">
              <div className="text-sm text-[var(--muted)] mb-1">
                Direct Competitors
              </div>
              <div className="font-semibold text-[var(--foreground)]">
                {growthData.market.competitors} identified
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Compact Grid: Milestones, Roadmap, Risk, Team */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Milestones Timeline - Compact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
            Milestones & Progress
          </h3>
          <div className="space-y-3">
            {growthData.milestones.map((milestone: any, index: number) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex flex-col items-center pt-0.5">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      milestone.status === "completed"
                        ? "bg-[var(--accent)]"
                        : milestone.status === "in-progress"
                          ? "bg-yellow-500"
                          : "bg-[var(--border)]"
                    }`}
                  />
                  {index < growthData.milestones.length - 1 && (
                    <div
                      className={`w-0.5 h-8 ${
                        milestone.status === "completed"
                          ? "bg-[var(--accent)]"
                          : "bg-[var(--border)]"
                      }`}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className="text-xs font-semibold text-[var(--foreground)] truncate">
                      {milestone.title}
                    </div>
                    {milestone.status === "completed" && (
                      <Icon
                        name="check"
                        size={12}
                        className="text-[var(--accent)] flex-shrink-0"
                      />
                    )}
                    {milestone.status === "in-progress" && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 flex-shrink-0">
                        In Progress
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {new Date(milestone.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Strategic Roadmap - Compact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
            Strategic Roadmap & Next Plans
          </h3>
          <div className="space-y-3">
            {growthData.plans.map((plan: any, index: number) => (
              <div
                key={index}
                className="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-bold text-[var(--foreground)]">
                    {plan.quarter}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {formatCurrency(plan.budget)}
                  </div>
                </div>
                <ul className="space-y-1">
                  {plan.goals
                    .slice(0, 3)
                    .map((goal: string, goalIndex: number) => (
                      <li
                        key={goalIndex}
                        className="flex items-start gap-2 text-xs"
                      >
                        <Icon
                          name="check"
                          size={12}
                          className="text-[var(--accent)] mt-0.5 flex-shrink-0"
                        />
                        <span className="text-[var(--foreground)] leading-relaxed">
                          {goal}
                        </span>
                      </li>
                    ))}
                  {plan.goals.length > 3 && (
                    <li className="text-xs text-[var(--muted)] pl-4">
                      +{plan.goals.length - 3} more goals
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Risk Assessment - Compact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
            Risk Assessment
          </h3>
          <div className="space-y-2">
            {growthData.risks.map((risk: any, index: number) => (
              <div
                key={index}
                className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[var(--foreground)]">
                    {risk.type}
                  </span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded border ${
                      risk.level === "Low"
                        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                        : risk.level === "Medium"
                          ? "border-yellow-500/50 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                          : "border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {risk.level}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] line-clamp-2">
                  {risk.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Leadership Team - Compact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.7 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
            Leadership Team
          </h3>
          <div className="space-y-2">
            {growthData.team.map((member: any, index: number) => (
              <div
                key={index}
                className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
              >
                <div className="text-xs font-semibold text-[var(--foreground)] mb-0.5">
                  {member.name}
                </div>
                <div className="text-xs text-[var(--muted)] mb-1">
                  {member.role}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {member.experience} • Joined {member.joined}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.8 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-4">
          <Link
            href={`/investor/messages?project=${project.id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--foreground)] bg-transparent text-[var(--foreground)] text-sm font-normal hover:opacity-90 transition-opacity"
          >
            <Icon name="message" size={16} />
            Message Founder
          </Link>
          <Link
            href={`/investor/projects/${project.id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--foreground)] bg-transparent text-[var(--foreground)] text-sm font-normal hover:opacity-90 transition-opacity"
          >
            <Icon name="eye" size={16} />
            View Full Project Page
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
