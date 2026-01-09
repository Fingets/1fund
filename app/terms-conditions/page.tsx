"use client";

import { motion } from "framer-motion";
import TopNavbar from "@/components/landing/top-navbar";
import FooterWithCTA from "@/components/landing/footer-with-cta";

export default function TermsConditionsPage() {
  return (
    <div className="relative w-full min-h-screen bg-[var(--background)] flex flex-col">
      <TopNavbar />
      
      <main className="flex-1 py-20 md:py-32">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--foreground)] mb-4">
              Terms & Conditions
            </h1>
            <p className="text-base text-[var(--muted)]">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white rounded-3xl p-8 md:p-12 lg:p-16 space-y-8"
          >
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                1. Acceptance of Terms
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                By accessing or using 1Fund ("the Platform"), you agree to be bound by these Terms & Conditions ("Terms"). If you do not agree to these Terms, you may not access or use our services. These Terms apply to all users, including investors, founders, creators, and visitors.
              </p>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We reserve the right to modify these Terms at any time. Material changes will be notified through our platform or via email. Your continued use after such modifications constitutes acceptance of the updated Terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                2. Description of Service
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                1Fund is an AI-powered platform that connects investors with startups, creators, and social initiatives. Our services include:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                <li>Facilitating equity investments in startups</li>
                <li>Enabling reward-based pre-orders for innovative products</li>
                <li>Supporting donation crowdfunding, including Sadaqah Jariyah projects</li>
                <li>Providing analytics, market insights, and matching services</li>
                <li>Offering communication tools between investors and project creators</li>
              </ul>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We act as an intermediary platform and do not provide investment advice, guarantee returns, or assume responsibility for investment outcomes.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                3. User Accounts and Registration
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  3.1 Eligibility
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  You must be at least 18 years old and legally capable of entering into binding agreements to use our platform. By registering, you represent and warrant that you meet these requirements.
                </p>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  3.2 Account Responsibilities
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  You are responsible for:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                  <li>Maintaining the confidentiality of your account credentials</li>
                  <li>All activities that occur under your account</li>
                  <li>Providing accurate, current, and complete information</li>
                  <li>Updating your information promptly when changes occur</li>
                  <li>Notifying us immediately of any unauthorized access</li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                4. User Conduct
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                You agree not to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe upon intellectual property rights</li>
                <li>Post false, misleading, or fraudulent information</li>
                <li>Engage in spam, harassment, or abusive behavior</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Interfere with or disrupt the platform's functionality</li>
                <li>Use automated systems to access the platform without permission</li>
                <li>Impersonate any person or entity</li>
                <li>Solicit funds for illegal purposes</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                5. Investment Terms
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  5.1 Investment Risks
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  All investments carry inherent risks, including the potential loss of your entire investment. Past performance does not guarantee future results. You acknowledge that:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                  <li>Startup investments are highly speculative and illiquid</li>
                  <li>You may lose your entire investment</li>
                  <li>Returns are not guaranteed</li>
                  <li>You should only invest what you can afford to lose</li>
                  <li>You should seek independent financial advice before investing</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  5.2 No Investment Advice
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  We do not provide investment, financial, legal, or tax advice. All information on the platform is for informational purposes only. You are solely responsible for your investment decisions.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  5.3 Due Diligence
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  You are responsible for conducting your own due diligence before making any investment. We do not verify or guarantee the accuracy of information provided by project creators.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                6. Project Listings
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  6.1 Creator Responsibilities
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  If you list a project on our platform, you agree to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                  <li>Provide accurate and complete information about your project</li>
                  <li>Use funds solely for the stated purposes</li>
                  <li>Fulfill all obligations to investors and backers</li>
                  <li>Comply with all applicable laws and regulations</li>
                  <li>Update backers regularly on project progress</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  6.2 Project Moderation
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  We reserve the right to review, modify, or remove any project listing at our discretion. We may reject or remove projects that violate these Terms or our policies.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                7. Fees and Payments
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We may charge fees for certain services, including platform fees for successful transactions. All fees will be clearly disclosed before you complete a transaction. Payment processing is handled by third-party payment processors, and you agree to their terms and conditions.
              </p>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                All fees are non-refundable unless otherwise stated or required by law. Refunds for investments are subject to the terms agreed upon with project creators.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                8. Intellectual Property
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                The Platform and its content, including but not limited to text, graphics, logos, software, and design, are owned by 1Fund or its licensors and are protected by intellectual property laws. You may not reproduce, distribute, or create derivative works without our written permission.
              </p>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                By posting content on our platform, you grant us a non-exclusive, worldwide, royalty-free license to use, display, and distribute your content for the purpose of operating the platform.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                9. Disclaimers and Limitation of Liability
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  9.1 Platform Availability
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  We strive to maintain platform availability but do not guarantee uninterrupted or error-free service. We may suspend or terminate access for maintenance, updates, or other reasons.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  9.2 Limitation of Liability
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  To the maximum extent permitted by law, 1Fund and its affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or investment capital, arising from your use of the platform.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                10. Indemnification
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                You agree to indemnify and hold harmless 1Fund, its affiliates, officers, directors, employees, and agents from any claims, damages, losses, liabilities, and expenses (including legal fees) arising from your use of the platform, violation of these Terms, or infringement of any rights of another party.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                11. Termination
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We may suspend or terminate your account at any time for violation of these Terms or for any other reason at our discretion. You may terminate your account at any time by contacting us. Upon termination, your right to use the platform will immediately cease, but provisions that by their nature should survive will remain in effect.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                12. Dispute Resolution
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                Any disputes arising from these Terms or your use of the platform shall be resolved through good faith negotiation. If negotiation fails, disputes shall be resolved through binding arbitration in accordance with applicable arbitration rules, unless otherwise required by law.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                13. Governing Law
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                These Terms shall be governed by and construed in accordance with applicable laws. Any legal action or proceeding shall be brought in the appropriate courts.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                14. Contact Information
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                If you have questions about these Terms, please contact us at:
              </p>
              <div className="bg-[var(--background)] p-6 rounded-xl space-y-2">
                <p className="text-base text-[var(--foreground)]">
                  <strong>Email:</strong> legal@1fund.com
                </p>
                <p className="text-base text-[var(--foreground)]">
                  <strong>Address:</strong> 1Fund Platform
                </p>
              </div>
            </section>
          </motion.div>

        </div>
      </main>
      
      <FooterWithCTA />
    </div>
  );
}

