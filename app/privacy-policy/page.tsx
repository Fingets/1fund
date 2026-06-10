"use client";

import { motion } from "framer-motion";
import TopNavbar from "@/components/landing/top-navbar";
import FooterWithCTA from "@/components/landing/footer-with-cta";

/**
 * NOTE (launch checklist): final wording pending lawyer review.
 * Drafted for the reward-based, all-or-nothing launch — no equity
 * investing or donation (Sadaqah Jariyah) offerings.
 */
export default function PrivacyPolicyPage() {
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
              Privacy Policy
            </h1>
            <p className="text-base text-[var(--muted)]">
              Last updated: June 11, 2026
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
                1. Introduction
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                Welcome to 1Fund (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We are committed to
                protecting your privacy and ensuring the security of your
                personal information. This Privacy Policy explains how we
                collect, use, disclose, and safeguard your information when you
                use our reward-based crowdfunding platform, which connects
                supporters with campaign creators.
              </p>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                By using 1Fund, you agree to the collection and use of
                information in accordance with this policy. If you do not agree
                with our policies and practices, please do not use our services.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                2. Information We Collect
              </h2>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  2.1 Personal Information
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  We collect information that you provide directly to us,
                  including:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                  <li>
                    Name, email address, phone number, and contact information
                  </li>
                  <li>Account credentials and authentication information</li>
                  <li>
                    Profile information, including professional background and
                    campaign or pledge preferences
                  </li>
                  <li>
                    Payment information necessary for pledge transactions and
                    refunds (processed securely through third-party payment
                    processors such as Payme and Click)
                  </li>
                  <li>
                    Documents and information submitted for campaign listings
                    or creator identity verification (KYC)
                  </li>
                  <li>
                    Communication records, including messages sent through our
                    platform
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  2.2 Automatically Collected Information
                </h3>
                <p className="text-base text-[var(--foreground)] leading-relaxed">
                  When you access our platform, we automatically collect certain
                  information, including:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                  <li>
                    Device information (IP address, browser type, operating
                    system)
                  </li>
                  <li>Usage data (pages visited, time spent, actions taken)</li>
                  <li>Cookies and similar tracking technologies</li>
                  <li>Location data (if permitted)</li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                3. How We Use Your Information
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Process pledges, payouts, and refunds</li>
                <li>Match supporters with relevant campaigns</li>
                <li>
                  Communicate with you about your account, transactions, and
                  platform updates
                </li>
                <li>Send marketing communications (with your consent)</li>
                <li>Detect and prevent fraud, abuse, and security threats</li>
                <li>Comply with legal obligations and enforce our terms</li>
                <li>Analyze usage patterns to enhance user experience</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                4. Information Sharing and Disclosure
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We do not sell your personal information. We may share your
                information in the following circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                <li>
                  <strong>With other users:</strong> Profile information and
                  campaign details are visible to other users as necessary for
                  the platform&apos;s functionality
                </li>
                <li>
                  <strong>Service providers:</strong> We share information with
                  trusted third-party service providers who assist in operating
                  our platform (payment processors, hosting services, analytics
                  providers)
                </li>
                <li>
                  <strong>Legal requirements:</strong> We may disclose
                  information if required by law or to protect our rights and
                  safety
                </li>
                <li>
                  <strong>Business transfers:</strong> In the event of a merger,
                  acquisition, or sale of assets, your information may be
                  transferred
                </li>
                <li>
                  <strong>With your consent:</strong> We may share information
                  for other purposes with your explicit consent
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                5. Data Security
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We implement industry-standard security measures to protect your
                personal information, including encryption, secure servers, and
                access controls. However, no method of transmission over the
                internet is 100% secure, and we cannot guarantee absolute
                security.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                6. Your Rights and Choices
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                You have the right to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-[var(--foreground)] ml-4">
                <li>Access and review your personal information</li>
                <li>Update or correct inaccurate information</li>
                <li>Request deletion of your account and personal data</li>
                <li>Opt-out of marketing communications</li>
                <li>Manage cookie preferences through your browser settings</li>
                <li>Request a copy of your data in a portable format</li>
              </ul>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                To exercise these rights, please contact us at the information
                provided below.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                7. Cookies and Tracking Technologies
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We use cookies and similar technologies to enhance your
                experience, analyze usage, and deliver personalized content. You
                can control cookies through your browser settings, but disabling
                cookies may limit certain features of our platform.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                8. Children&apos;s Privacy
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                Our platform is not intended for individuals under the age of
                18. We do not knowingly collect personal information from
                children. If you believe we have collected information from a
                child, please contact us immediately.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                9. International Data Transfers
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                Your information may be transferred to and processed in
                countries other than your country of residence. We ensure
                appropriate safeguards are in place to protect your data in
                accordance with this Privacy Policy.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                10. Changes to This Privacy Policy
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                We may update this Privacy Policy from time to time. We will
                notify you of any material changes by posting the new policy on
                this page and updating the &quot;Last updated&quot; date. Your continued
                use of our platform after such changes constitutes acceptance of
                the updated policy.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                11. Contact Us
              </h2>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                If you have questions, concerns, or requests regarding this
                Privacy Policy or our data practices, please contact us at:
              </p>
              <div className="bg-[var(--background)] p-6 rounded-xl space-y-2">
                <p className="text-base text-[var(--foreground)]">
                  <strong>Email:</strong> privacy@1fund.com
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
