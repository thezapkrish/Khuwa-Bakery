import { PageMeta } from '../components/PageMeta';

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <PageMeta
        title="Privacy Policy – Khuwa Bakery Kathmandu"
        description="Privacy policy describing how Khuwa Bakery handles customer order inquiries, communications, and map features."
      />

      <div className="glass-card p-7 sm:p-11 space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#70452F]">Legal &amp; Privacy</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#30221D]/60">Khuwa Bakery · Kathmandu, Nepal</p>
        </div>

        <section className="space-y-2 text-sm text-[#30221D]/80 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#30221D]">
            1. Information We Collect
          </h2>
          <p>
            When you submit an order inquiry through our website, we collect your name, phone
            number, optional email address, preferred pickup or delivery date, and order
            preferences solely to confirm and fulfill your bakery request.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#30221D]/80 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#30221D]">
            2. Order &amp; Inquiry Communications
          </h2>
          <p>
            When you place an online order or send an inquiry, Khuwa Bakery uses the phone number
            or email address you provide solely to confirm availability, customization details,
            final pricing, and pickup or delivery timing.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#30221D]/80 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#30221D]">
            3. Google Maps Integration
          </h2>
          <p>
            This website integrates Google Maps Platform services to display Khuwa Bakery&rsquo;s
            location in Kathmandu. Use of the interactive map is subject to the{' '}
            <a
              href="https://maps.google.com/help/terms_maps/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#70452F]"
            >
              Google Maps/Google Earth Additional Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#70452F]"
            >
              Google Privacy Policy
            </a>
            .
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#30221D]/80 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-[#30221D]">
            4. Data Retention &amp; Contact
          </h2>
          <p>
            We do not sell or rent your personal contact information. To request correction or
            removal of an order record, please contact Khuwa Bakery directly via our Contact page.
          </p>
        </section>
      </div>
    </div>
  );
}
