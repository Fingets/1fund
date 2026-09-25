"use client";

import { motion } from "framer-motion";
import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import TopNavbar from "@/components/landing/top-navbar";
import FooterWithCTA from "@/components/landing/footer-with-cta";

/**
 * NOTE (launch checklist): final wording pending lawyer review.
 * Drafted for the reward-based, all-or-nothing launch — no equity
 * investing or donation (Sadaqah Jariyah) offerings.
 */
export default function CodeOfConductPage() {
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
              Code of Conduct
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
                Our Commitment
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                At 1fund, we are committed to fostering a respectful, inclusive,
                and trustworthy community that connects supporters with creators
                bringing new products and ideas to life. This Code of Conduct
                outlines the standards of behavior we expect from all members of
                our community.
              </p>
              <p className="text-base text-foreground leading-relaxed">
                By using our platform, you agree to uphold these principles and
                contribute to a positive environment for all participants.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                1. Respect and Inclusivity
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  1.1 Treat Everyone with Respect
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  We value diversity and welcome participants from all
                  backgrounds, cultures, and perspectives. You must:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>Treat all community members with dignity and respect</li>
                  <li>
                    Be considerate of different viewpoints and experiences
                  </li>
                  <li>Communicate professionally and constructively</li>
                  <li>Refrain from discriminatory language or behavior</li>
                  <li>Respect cultural and religious differences</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  1.2 Zero Tolerance for Harassment
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  We have zero tolerance for harassment, including but not
                  limited to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>
                    Offensive comments related to gender, race, religion,
                    nationality, or other protected characteristics
                  </li>
                  <li>Unwelcome sexual advances or inappropriate behavior</li>
                  <li>Intimidation, threats, or personal attacks</li>
                  <li>Stalking or following</li>
                  <li>
                    Publishing others&apos; private information without consent
                  </li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                2. Honesty and Transparency
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  2.1 Accurate Information
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  All information you provide must be accurate, truthful, and
                  up-to-date. This includes:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>Profile information and credentials</li>
                  <li>
                    Campaign descriptions, funding goals, and reward details
                  </li>
                  <li>Progress updates and estimated delivery timelines</li>
                  <li>Communication with other users</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  2.2 Disclosure of Conflicts
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  You must disclose any material conflicts of interest,
                  relationships, or circumstances that could affect transactions
                  or relationships on the platform.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                3. Professional Conduct
              </h2>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  3.1 For Campaign Creators
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  If you&apos;re raising funds for a campaign, you must:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>Present your campaign honestly and accurately</li>
                  <li>Use funds solely for stated purposes</li>
                  <li>Provide regular progress updates to your supporters</li>
                  <li>Fulfill the rewards you have promised</li>
                  <li>Respond promptly to inquiries and concerns</li>
                  <li>Respect intellectual property rights</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  3.2 For Supporters
                </h3>
                <p className="text-base text-foreground leading-relaxed">
                  If you&apos;re supporting campaigns, you must:
                </p>
                <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                  <li>
                    Evaluate a campaign and its creator before reserving your
                    interest
                  </li>
                  <li>Respect confidentiality when requested</li>
                  <li>Provide constructive feedback when appropriate</li>
                  <li>
                    Only reserve interest you genuinely intend to follow through
                    on (reservations are free and never charged, but they signal
                    real demand to creators)
                  </li>
                  <li>Respect the autonomy of campaign creators</li>
                  <li>Understand that rewards may be delayed or changed</li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                4. Privacy and Confidentiality
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                Respect the privacy and confidentiality of others:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                <li>
                  Do not share others&apos; personal information without consent
                </li>
                <li>Respect confidential business information</li>
                <li>
                  Use information obtained through the platform only for its
                  intended purpose
                </li>
                <li>Report privacy violations to our team</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                5. Compliance with Laws
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                All users must comply with applicable laws and regulations,
                including:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                <li>Crowdfunding and payment services regulations</li>
                <li>Anti-money laundering (AML) requirements</li>
                {IDENTITY_VERIFICATION_ENABLED && (
                  <li>Know Your Customer (KYC) obligations</li>
                )}
                <li>Tax reporting requirements</li>
                <li>Consumer protection laws</li>
                <li>Intellectual property laws</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                6. Prohibited Activities
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                The following activities are strictly prohibited:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                <li>Fraud, misrepresentation, or deception</li>
                <li>Money laundering or financing illegal activities</li>
                <li>
                  Reserving interest in (or, when payments launch, pledging to)
                  your own campaign to inflate its support total
                </li>
                <li>Spam, phishing, or unauthorized solicitation</li>
                <li>Creating fake accounts or impersonating others</li>
                <li>Attempting to circumvent platform security or policies</li>
                <li>Using the platform for illegal purposes</li>
                <li>Violating intellectual property rights</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                7. Reporting Violations
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                If you witness or experience behavior that violates this Code of
                Conduct, please report it immediately. We take all reports
                seriously and will investigate promptly.
              </p>
              <div className="bg-background p-6 rounded-xl space-y-2">
                <p className="text-base text-foreground">
                  <strong>Report violations to:</strong>
                </p>
                <p className="text-base text-foreground">
                  Email: conduct@1fund.uz
                </p>
                <p className="text-base text-foreground">
                  Include as much detail as possible, including screenshots,
                  messages, or other evidence.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                8. Enforcement
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                Violations of this Code of Conduct may result in:
              </p>
              <ul className="list-disc list-inside space-y-2 text-base text-foreground ml-4">
                <li>Warnings and requests for corrective action</li>
                <li>Temporary suspension of account privileges</li>
                <li>Permanent ban from the platform</li>
                <li>Legal action when appropriate</li>
                <li>Reporting to relevant authorities</li>
              </ul>
              <p className="text-base text-foreground leading-relaxed">
                We reserve the right to take any action we deem necessary to
                maintain the integrity and safety of our community.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                9. Continuous Improvement
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                We are committed to continuously improving our platform and
                community standards. We welcome feedback and suggestions for how
                we can better serve our community while maintaining high ethical
                standards.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">
                10. Questions and Support
              </h2>
              <p className="text-base text-foreground leading-relaxed">
                If you have questions about this Code of Conduct or need
                clarification on acceptable behavior, please contact us:
              </p>
              <div className="bg-background p-6 rounded-xl space-y-2">
                <p className="text-base text-foreground">
                  <strong>Email:</strong> support@1fund.uz
                </p>
                <p className="text-base text-foreground">
                  <strong>Address:</strong> 1fund Platform
                </p>
              </div>
            </section>

            <div className="border-t border-border pt-8 mt-8">
              <p className="text-sm text-muted italic">
                By participating in the 1fund community, you commit to upholding
                these standards and contributing to a positive, respectful, and
                successful platform for all.
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      <FooterWithCTA />
    </div>
  );
}
