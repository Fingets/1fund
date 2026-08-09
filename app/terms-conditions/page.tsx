"use client";

import { motion } from "framer-motion";
import TopNavbar from "@/components/landing/top-navbar";
import FooterWithCTA from "@/components/landing/footer-with-cta";

/**
 * NOTE (launch checklist): final wording pending lawyer review.
 * Drafted for the reward-based, all-or-nothing launch — no equity
 * investing or donation (Sadaqah Jariyah) offerings.
 */
export default function TermsConditionsPage() {
  return (
    <div className="relative w-full min-h-screen bg-background flex flex-col">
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
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Terms & Conditions
            </h1>
            <p className="text-base text-muted">Last updated: June 11, 2026</p>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white rounded-3xl p-8 md:p-12 lg:p-16 space-y-8"
          >
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                1. Acceptance of Terms
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                By accessing or using 1fund (&quot;the Platform&quot;), you
                agree to be bound by these Terms & Conditions
                (&quot;Terms&quot;). If you do not agree to these Terms, you may
                not access or use our services. These Terms apply to all users,
                including supporters, campaign creators, and visitors.
              </p>
              <p className="text-base text-foreground leading-relaxed">
                We reserve the right to modify these Terms at any time. Material
                changes will be notified through our platform or via email. Your
                continued use after such modifications constitutes acceptance of
                the updated Terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                2. Description of Service
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                1fund is a reward-based crowdfunding platform that connects
                supporters with creators bringing new products and ideas to
                life. Our services include:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                <li>
                  Hosting reward-based crowdfunding campaigns with a funding
                  goal and deadline
                </li>
                <li>
                  Collecting reservations of supporter interest in campaigns. No
                  payment is collected at this stage; when payments launch,
                  pledges will be processed through licensed third-party payment
                  providers
                </li>
                <li>
                  Operating an all-or-nothing funding model: a campaign only
                  proceeds toward funding if it reaches its goal by its deadline
                </li>
                <li>
                  Providing campaign discovery, analytics, and progress-tracking
                  tools
                </li>
                <li>
                  Offering communication tools between supporters and campaign
                  creators
                </li>
              </ul>
              <p className="text-base text-foreground leading-relaxed">
                We act as an intermediary platform. We are not a party to the
                agreement between creators and supporters, we do not manufacture
                or deliver rewards, and we do not guarantee that any campaign
                will succeed or that rewards will be delivered as described.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                3. User Accounts and Registration
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  3.1 Eligibility
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  You must be at least 18 years old and legally capable of
                  entering into binding agreements to use our platform. By
                  registering, you represent and warrant that you meet these
                  requirements.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  3.2 Account Responsibilities
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  You are responsible for:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>
                    Maintaining the confidentiality of your account credentials
                  </li>
                  <li>All activities that occur under your account</li>
                  <li>Providing accurate, current, and complete information</li>
                  <li>Updating your information promptly when changes occur</li>
                  <li>Notifying us immediately of any unauthorized access</li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                4. User Conduct
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                You agree not to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe upon intellectual property rights</li>
                <li>Post false, misleading, or fraudulent information</li>
                <li>Engage in spam, harassment, or abusive behavior</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>
                  Interfere with or disrupt the platform&apos;s functionality
                </li>
                <li>
                  Use automated systems to access the platform without
                  permission
                </li>
                <li>Impersonate any person or entity</li>
                <li>Solicit funds for illegal purposes</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                5. Reservations, Pledges, and Rewards
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  5.1 Nature of a Reservation and a Pledge
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  At the current stage of the platform, supporting a campaign
                  means reserving your interest: no money is collected, no
                  payment details are required, and a reservation is not a
                  binding payment obligation. You may cancel a reservation at
                  any time, and no payment will ever be taken without your
                  explicit confirmation.
                </p>
                <p className="text-base text-foreground leading-relaxed">
                  When payments launch, a pledge will be a contribution to a
                  creator&apos;s campaign in exchange for a promised reward. It
                  is not an investment and not a retail purchase from 1fund. You
                  acknowledge that:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>
                    Pledging does not grant you equity, ownership, profit share,
                    or any financial return
                  </li>
                  <li>
                    Rewards may be delayed, modified, or in some cases not
                    delivered
                  </li>
                  <li>
                    The campaign creator — not 1fund — is responsible for
                    producing and delivering rewards
                  </li>
                  <li>
                    You should only pledge amounts you are comfortable
                    contributing
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  5.2 All-or-Nothing Funding
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  Every campaign sets a funding goal and a deadline. At the
                  current reservation stage, no funds are collected, so no
                  refunds are necessary — if a campaign does not gather enough
                  support by its deadline, nothing happens automatically: no
                  money was ever collected, and supporters may keep or cancel
                  their reservations at any time. When payments launch: if the
                  goal is reached by the deadline, the creator will receive the
                  funds raised (less the platform fee) and become obligated to
                  fulfill the promised rewards; if the goal is not reached, the
                  campaign fails and all pledges will be refunded to supporters
                  in full.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  5.3 Your Own Judgment
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  We do not provide financial, legal, or tax advice. While
                  creators pass identity verification (KYC) and campaigns are
                  reviewed before going live, this review does not guarantee the
                  accuracy of campaign information or the delivery of rewards.
                  You are responsible for evaluating a campaign and its creator
                  before reserving your interest or pledging.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                6. Campaign Listings
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  6.1 Creator Responsibilities
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  If you create a campaign on our platform, you agree to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>
                    Provide accurate and complete information about your
                    campaign
                  </li>
                  <li>Use funds solely for the stated purposes</li>
                  <li>Fulfill the rewards promised to your supporters</li>
                  <li>Comply with all applicable laws and regulations</li>
                  <li>
                    Post regular progress updates (at least monthly) for your
                    supporters
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  6.2 Campaign Moderation
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  We reserve the right to review, modify, or remove any campaign
                  listing at our discretion. We may reject or remove campaigns
                  that violate these Terms or our policies.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                7. Fees and Payments
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                Using the platform is currently free of charge: reserving
                interest in a campaign involves no payment, and no fees are
                collected from supporters or creators at this stage.
              </p>
              <p className="text-base text-foreground leading-relaxed">
                When payments launch: if a campaign reaches its funding goal,
                1fund will deduct a 7% platform fee from the total amount raised
                before transferring funds to the creator, and supporters will
                pay a 2% payment processing fee on top of their pledge. If a
                campaign does not reach its goal, no fees will be charged and
                all pledges will be refunded in full. Payment processing will be
                handled by licensed third-party payment processors, and you will
                agree to their terms and conditions. Fees will be disclosed
                before you complete any transaction.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                8. Intellectual Property
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                The Platform and its content, including but not limited to text,
                graphics, logos, software, and design, are owned by 1fund or its
                licensors and are protected by intellectual property laws. You
                may not reproduce, distribute, or create derivative works
                without our written permission.
              </p>
              <p className="text-base text-foreground leading-relaxed">
                By posting content on our platform, you grant us a
                non-exclusive, worldwide, royalty-free license to use, display,
                and distribute your content for the purpose of operating the
                platform.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                9. Disclaimers and Limitation of Liability
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  9.1 Platform Availability
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  We strive to maintain platform availability but do not
                  guarantee uninterrupted or error-free service. We may suspend
                  or terminate access for maintenance, updates, or other
                  reasons.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  9.2 Limitation of Liability
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  To the maximum extent permitted by law, 1fund and its
                  affiliates shall not be liable for any indirect, incidental,
                  special, consequential, or punitive damages, including loss of
                  profits, data, or pledged funds, arising from your use of the
                  platform.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                10. Indemnification
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                You agree to indemnify and hold harmless 1fund, its affiliates,
                officers, directors, employees, and agents from any claims,
                damages, losses, liabilities, and expenses (including legal
                fees) arising from your use of the platform, violation of these
                Terms, or infringement of any rights of another party.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                11. Termination
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                We may suspend or terminate your account at any time for
                violation of these Terms or for any other reason at our
                discretion. You may terminate your account at any time by
                contacting us. Upon termination, your right to use the platform
                will immediately cease, but provisions that by their nature
                should survive will remain in effect.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                12. Dispute Resolution
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                Any disputes arising from these Terms or your use of the
                platform shall be resolved through good faith negotiation. If
                negotiation fails, disputes shall be resolved through binding
                arbitration in accordance with applicable arbitration rules,
                unless otherwise required by law.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                13. Governing Law
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                These Terms shall be governed by and construed in accordance
                with applicable laws. Any legal action or proceeding shall be
                brought in the appropriate courts.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                14. Contact Information
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                If you have questions about these Terms, please contact us at:
              </p>
              <div className="bg-background p-6 rounded-xl space-y-2">
                <p className="text-base text-foreground">
                  <strong>Email:</strong> legal@1fund.uz
                </p>
                <p className="text-base text-foreground">
                  <strong>Address:</strong> 1fund Platform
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
