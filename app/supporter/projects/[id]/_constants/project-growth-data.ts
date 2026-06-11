/**
 * Project growth data constants
 * This would normally come from an API in production
 */

import type { StartupGrowthData } from "../_types/project-growth.types";

/**
 * Growth data for different projects
 */
export const STARTUP_GROWTH_DATA: Record<string, StartupGrowthData> = {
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
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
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
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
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
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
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
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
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
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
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
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  "samarkand-ceramics": {
    monthlyGrowth: [
      { month: "Jan", users: 180, revenue: 5200, customers: 24 },
      { month: "Feb", users: 260, revenue: 6800, customers: 31 },
      { month: "Mar", users: 340, revenue: 8100, customers: 42 },
      { month: "Apr", users: 470, revenue: 9600, customers: 55 },
      { month: "May", users: 640, revenue: 11900, customers: 73 },
      { month: "Jun", users: 820, revenue: 14400, customers: 96 },
    ],
    financials: {
      currentRevenue: 14400,
      monthlyGrowthRate: 21.0,
      burnRate: 6000,
      runway: 24,
      arr: 172800,
      cac: 18,
      ltv: 240,
      churnRate: 1.2,
    },
    metrics: {
      activeUsers: 820,
      newUsersThisMonth: 180,
      retentionRate: 91.0,
      engagementRate: 74.5,
      nps: 81,
    },
    milestones: [
      { date: "2026-04-15", title: "Campaign Launched", status: "completed" },
      { date: "2026-05-20", title: "All Reward Tiers Sold Out", status: "completed" },
      { date: "2026-06-04", title: "Funded at 120% of Goal", status: "completed" },
      { date: "2026-08-15", title: "New Kiln Installed", status: "pending" },
      { date: "2026-09-30", title: "Backer Rewards Shipped", status: "pending" },
      { date: "2026-11-30", title: "Showroom Opening", status: "pending" },
    ],
    team: [
      {
        name: "Dilnoza Rakhimova",
        role: "Founder & Master Potter",
        joined: "2024-02",
        experience: "22 years",
      },
      {
        name: "Bekzod Yusupov",
        role: "Master Potter, Glazes",
        joined: "2024-02",
        experience: "18 years",
      },
      {
        name: "Madina Tashkentova",
        role: "Studio & Production Lead",
        joined: "2024-09",
        experience: "9 years",
      },
      {
        name: "Aziz Karimov",
        role: "Sales & Partnerships",
        joined: "2025-03",
        experience: "7 years",
      },
    ],
    plans: [
      {
        quarter: "Q3 2026",
        goals: [
          "Install the new high-capacity kiln",
          "Complete the first signature collection production run",
          "Ship all sold-out reward tiers to 312 backers",
          "Hire two additional apprentices",
        ],
        budget: 28000,
      },
      {
        quarter: "Q4 2026",
        goals: [
          "Open the showroom near Registan",
          "Sign standing orders with 5 restaurants and hotels",
          "Launch the online catalog with batch provenance",
        ],
        budget: 22000,
      },
      {
        quarter: "Q1 2027",
        goals: [
          "Launch the export collection with design retailers",
          "Host monthly open-workshop days",
          "Reach break-even on studio operations",
        ],
        budget: 18000,
      },
    ],
    risks: [
      {
        type: "Operational",
        level: "Medium",
        description: "Hand production limits batch sizes; kiln scheduling is the bottleneck",
      },
      {
        type: "Market",
        level: "Low",
        description: "Demand from tourism and hospitality consistently exceeds supply",
      },
      {
        type: "Financial",
        level: "Low",
        description: "Campaign fully funded; low fixed costs and 24-month runway",
      },
    ],
    market: {
      size: "$1.2B",
      growth: "12% CAGR",
      position: "Leading heritage ceramics studio in the region",
      competitors: 6,
    },
    videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
};

/**
 * Map numeric project IDs to slugs (ids match mock/projects.json — EduLearn VR
 * is id 7 and GreenMobility id 8 since the 4.1 renumbering)
 */
export const PROJECT_ID_TO_SLUG_MAP: Record<string, string> = {
  "1": "ecotech-solutions",
  "2": "healthai-diagnostics",
  "3": "foodwaste-zero",
  "4": "quantumsecure",
  "5": "samarkand-ceramics",
  "7": "edulearn-vr",
  "8": "greenmobility",
};
