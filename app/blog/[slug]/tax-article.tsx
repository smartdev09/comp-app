import Link from "next/link";

export function TaxArticle() {
  return (
    <div className="prose-blog">
      {/* ── Intro ── */}
      <Section>
        <p>
          I was complaining about how expensive everything had gotten. Inflation, bills, the constant small drain
          of card fees and ATM charges accumulating over a month. A colleague mentioned, almost in passing, that
          he&apos;d just gotten his taxes adjusted through the company: card deductions, ATM withdrawals, phone bills,
          all of it credited back through payroll. Then he asked if I was doing the same.
        </p>
        <p>I had no idea what he was talking about.</p>
        <p>
          Twenty minutes later, I understood something that nobody had explained to me in years of working at a
          registered IT company: I had been prepaying tax on every card swipe, every ATM withdrawal, every phone
          and internet bill, and my employer had the legal right to adjust all of it against my income tax
          liability. I just had to ask.
        </p>
        <p>
          I went back through 12 months of bank statements. Small deductions, every month, on things I barely
          noticed. I submitted one form. Sent one email.
        </p>
        <Callout variant="highlight">Rs. 20,000 came back.</Callout>
        <p>This article is everything I wish someone had told me on my first day.</p>
      </Section>

      {/* ── SALARY CTA ── */}
      <SalaryCTA />

      {/* ── Section 1 ── */}
      <H2>What&apos;s actually happening every time you transact</H2>
      <Section>
        <p>
          In Pakistan, the Income Tax Ordinance 2001 requires various institutions (banks, telecom companies,
          utility providers, airlines, educational institutions) to collect tax at the point of transaction and
          submit it to the FBR on your behalf. This is called <strong>advance tax</strong> or{" "}
          <strong>withholding tax (WHT)</strong>.
        </p>
        <p>
          It is not a penalty. It is not extra tax. It is a <em>prepayment</em> of your eventual income tax,
          collected in advance by whoever is facilitating your transaction.
        </p>
        <p>Here&apos;s what&apos;s being deducted from you constantly, whether you know it or not:</p>

        <div className="overflow-x-auto my-6">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Section</th>
                <th>What happens</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Mobile / internet bills", "s. 236", "15% advance tax on prepaid and postpaid bills"],
                ["ATM cash withdrawals", "s. 231AA", "Deducted on withdrawals above threshold"],
                ["Credit / debit card use", "s. 236", "Applied on domestic transactions"],
                ["Credit / debit card (foreign spends)", "s. 236Y", "Deducted by your bank"],
                ["Electricity bills above Rs. 25,000", "s. 235A", "Applied on domestic bills"],
                ["Education fees (private institutions)", "s. 236I", "Advance tax on school/college fees"],
                ["Airline tickets (international)", "s. 236L", "Collected by airlines"],
                ["Property purchase / sale", "s. 236K / 236C", "Collected at registration"],
                ["Vehicle purchase / sale", "s. 231B / 231A", "At time of registration or transfer"],
              ].map(([tx, sec, what]) => (
                <tr key={tx}>
                  <td>{tx}</td>
                  <td><code>{sec}</code></td>
                  <td>{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p>
          Every one of these is <strong>adjustable</strong> against your final income tax liability. The legal
          basis is Section 168 of the Income Tax Ordinance: credit for tax collected or deducted at source.
        </p>
        <p>
          The system is simple in theory: at the end of the year, you declare your income, compute your total
          tax, and subtract everything that was already deducted. If you over-paid, you get a refund. If you
          under-paid, you settle the balance.
        </p>
        <p>
          The problem: most salaried employees never do this. Their employer deducts salary tax, submits it to
          FBR, and the process ends there. All the other advance taxes (the card swipes, the ATM fees, the phone
          bills) just stay in the FBR&apos;s pocket.
        </p>
      </Section>

      {/* ── Section 2 ── */}
      <H2>Why your employer is the key</H2>
      <Section>
        <p>
          Here is where it gets interesting for IT sector employees specifically.
        </p>
        <p>
          Your employer is legally allowed to adjust advance tax deductions made on your behalf against the
          income tax they withhold from your salary. This means your company&apos;s payroll team can reduce the tax
          withheld from your monthly salary, since you&apos;ve already pre-paid part of it elsewhere.
        </p>
        <p>
          The adjustment has to happen during the fiscal year. Pakistan&apos;s tax year runs July to June. Any advance
          tax deducted within the same fiscal year (e.g., July 2024 to June 2025) can be adjusted in that
          year&apos;s payroll.
        </p>
        <p>
          The practical window: <strong>initiate the process 2–3 months before June</strong>. Payroll cutoff is
          typically the 20th of each month, so factor that in. If you miss June, you can still file for a refund
          directly with FBR when submitting your annual return. Having your employer adjust it in payroll is
          faster and simpler.
        </p>
      </Section>

      {/* ── Section 3 ── */}
      <H2>What you can claim</H2>
      <Section>
        <p>
          Based on the Income Tax Ordinance and confirmed by FBR&apos;s Finance Act 2025 circular, here&apos;s what&apos;s
          adjustable:
        </p>

        <p className="font-semibold text-neutral-800 mt-4 mb-1">The core three (most relevant for everyday earners):</p>
        <ul>
          <li>Card transactions (domestic and foreign): every swipe, every online purchase</li>
          <li>Cash withdrawals from ATMs and bank branches</li>
          <li>Mobile and internet bills: postpaid, prepaid, home broadband</li>
        </ul>

        <p className="font-semibold text-neutral-800 mt-6 mb-1">Additional credits worth knowing:</p>

        <p>
          <strong>Charitable donations (s. 61):</strong> If you&apos;ve donated to an FBR-approved institution or NGO,
          up to 30% of your taxable income is eligible for tax credit. You need a bank transfer or cheque as
          proof. Cash donations don&apos;t qualify.
        </p>
        <p>
          <strong>Life insurance premiums (s. 62A):</strong> A tax credit is available on life insurance
          premiums paid to an SECP-registered company. The limit is the lower of 20% of taxable income or Rs. 2
          million. The policy must not be surrendered within 2 years.
        </p>
        <p>
          <strong>Pension fund contributions (s. 62):</strong> Contributions to an approved voluntary pension
          fund (Al-Meezan, UBL, MCB, NBP, etc.) are eligible for a tax credit of up to 20% of taxable income.
          This credit directly reduces your tax payable, not just your taxable income.
        </p>
        <p>
          <strong>Housing loan interest (s. 64A):</strong> If you have a mortgage from a scheduled bank for
          construction or purchase of a house up to 1,500 sq ft, or a flat up to 2,000 sq ft, you can claim a
          credit on the profit on debt paid. Restored under Finance Act 2025.
        </p>
        <p>
          <strong>Medical allowance exemption:</strong> Medical allowance up to 10% of basic salary is exempt
          from income tax, provided your employer doesn&apos;t already offer a reimbursement scheme.
        </p>
        <p>
          <strong>Disability (s. 53):</strong> If you are a registered disabled individual, a 50% reduction in
          tax applies on salary income up to Rs. 1 million.
        </p>
      </Section>

      {/* ── Section 4 ── */}
      <H2>The exact process: what I did, step by step</H2>
      <Section>
        <StepBlock number={1} title="Confirm eligibility">
          Your company needs to be FBR-registered and run a compliant payroll. If you work at a registered IT or
          ITeS company in Pakistan, this almost certainly applies to you. Ask HR directly:{" "}
          <em>&ldquo;Does payroll process advance tax adjustments for employees?&rdquo;</em>
        </StepBlock>

        <StepBlock number={2} title="Collect your documents">
          <p>Go back through the full fiscal year (July to current month). You need:</p>
          <ul>
            <li>
              <strong>Bank statements</strong> from all accounts. Look for line items labeled{" "}
              <code>FED on banking transactions</code>, <code>WHT on cash withdrawal</code>,{" "}
              <code>Advance tax on card transaction</code>
            </li>
            <li>
              <strong>Mobile and internet bills</strong>: monthly statements for postpaid and broadband
            </li>
            <li>
              <strong>Any additional documents</strong> for credits you&apos;re claiming (donation receipts, insurance
              premium certificates, pension fund statements, home loan interest certificate)
            </li>
          </ul>
          <p className="mt-2">
            Avoid handwritten or paper receipts. These are not accepted. Digital statements and official
            documents only.
          </p>
        </StepBlock>

        <StepBlock number={3} title="Complete the IT3 Form">
          Your employer will provide an IT3 form, the standard form for declaring advance tax
          deductions and requesting adjustment. Fill in every relevant section. Make sure all documents are
          registered in your name; any document in someone else&apos;s name cannot be used for your adjustment.
        </StepBlock>

        <StepBlock number={4} title="Submit to payroll">
          Email your completed IT3 form and supporting documents to payroll with the subject line{" "}
          <strong>&ldquo;Advance tax&rdquo;</strong>. Ensure this is done before the 20th of the month for it to be
          processed in that month&apos;s payroll.
          <p className="mt-2">
            Do this before June to catch the current fiscal year. If you&apos;re reading this mid-year, start now.
            Every month you delay is a month&apos;s worth of advance tax that won&apos;t make it into the adjustment.
          </p>
        </StepBlock>

        <StepBlock number={5} title="Receive the adjustment">
          Payroll will reduce your salary tax withholding by the verified advance tax amount. You&apos;ll see it
          reflected in your payslip. In months where the adjustment exceeds salary tax withheld, the difference
          carries forward.
        </StepBlock>
      </Section>

      {/* ── Section 5 ── */}
      <H2>The filer vs. non-filer difference, and why it matters</H2>
      <Section>
        <p>
          If you are not on the FBR&apos;s Active Taxpayers List (ATL), you are paying <em>higher</em> WHT rates on
          every transaction. Banks, telecoms, and utilities charge non-filers a premium.
        </p>
        <p>
          Becoming a filer is free. It takes under an hour on the FBR IRIS portal using your CNIC. Once
          you&apos;re on the ATL:
        </p>
        <ul>
          <li>Your withholding rates drop</li>
          <li>All advance taxes become adjustable (not final)</li>
          <li>You build a documented tax history that matters for everything from property to vehicle registration</li>
        </ul>
        <p>
          If you&apos;re employed and earning, there is no reason not to be a filer. The advance taxes you&apos;ve paid as
          a non-filer are still adjustable, but at the non-filer rate. Future deductions will be at the lower
          filer rate once you register.
        </p>
      </Section>

      {/* ── Section 6 ── */}
      <H2>A note on what is <em>not</em> adjustable</H2>
      <Section>
        <p>
          Not everything is adjustable. Some withholding taxes are designated as <strong>final taxes</strong>{" "}
          under the Ordinance. Once deducted, they cannot be credited against your income tax:
        </p>
        <ul>
          <li>Tax on <strong>dividends</strong></li>
          <li>Tax on <strong>prize bonds and lottery winnings</strong></li>
          <li>Tax on <strong>certain contracts</strong> specified under the Ordinance</li>
        </ul>
        <p>
          If you&apos;re unsure whether a specific deduction is adjustable or final, your payroll team or a tax
          consultant can clarify.
        </p>
      </Section>

      {/* ── Section 7 ── */}
      <H2>What I actually got back, and what I left on the table before</H2>
      <Section>
        <p>
          For context: I had been employed at an eligible company for over a year before this conversation
          happened. I had paid advance tax on every card transaction, every ATM withdrawal, every monthly phone
          and internet bill, for more than a year.
        </p>
        <p>When I went through 12 months of statements, the total came to Rs. 20,000+.</p>
        <p>
          That&apos;s not a life-changing number. But it is real money: a month of groceries, a utility cycle, a few
          months of internet bills. And it was money I had legally already paid, sitting unclaimed, because I had
          never submitted a form.
        </p>
        <p>
          The worse realisation: this had been happening since my first day in the industry. Multiple fiscal
          years. Multiple employers. Every one of them had the mechanism to help me claim it. None of them had
          told me to.
        </p>
      </Section>

      {/* ── Section 8: The Information Asymmetry Problem ── */}
      <H2>The information asymmetry problem</H2>
      <Section>
        <p>
          The engineers who know about this usually grew up in households where tax planning was just...
          discussed. Everyone else finds out through a colleague, years in.
        </p>
        <p>
          This information is public. It is legal. It is unambiguously yours to claim.
        </p>
        <p>
          But knowing it requires knowing where to look. This article is my small attempt to make the information
          slightly more available.
        </p>
      </Section>

      {/* ── Section 9 ── */}
      <H2>Three things to do this week</H2>
      <Section>
        <div className="space-y-4">
          <ActionItem number={1} title="Email payroll.">
            Ask if advance tax adjustments are being processed for this fiscal year and request the IT3 form.
            One email.
          </ActionItem>
          <ActionItem number={2} title="Download your bank statements.">
            Every account, for the full fiscal year. Do it now. Most banks only keep downloadable statements
            for a rolling window.
          </ActionItem>
          <ActionItem number={3} title="Pull your phone and internet bills.">
            Telecom WHT is consistent every month and is often the easiest to document.
          </ActionItem>
        </div>
        <p className="mt-5">The process takes less than an hour to initiate. The rest is waiting.</p>
      </Section>

      {/* ── Final Thought ── */}
      <H2>Final thought</H2>
      <Section>
        <p>The Rs. 20,000 I recovered isn&apos;t the point of this article.</p>
        <p>
          The point is that I had been working in this industry for years, at companies with the exact mechanism
          to help me, and it had never come up: not in onboarding, not in a manager conversation, not in a
          company email.
        </p>
        <p>
          If you&apos;re a team lead or engineering manager: share this. Put it in your team&apos;s onboarding. Add it to
          the start-of-fiscal-year checklist. The people who most need this information are the ones least likely
          to find it on their own.
        </p>
      </Section>

      <div className="mt-10 pt-6 border-t border-neutral-200">
        <p className="text-xs text-neutral-400 leading-relaxed">
          <strong className="text-neutral-500">Legal note:</strong> Tax laws change with each Finance Act. The
          details above reflect provisions through Finance Act 2025. Confirm current rates and eligibility with
          your company&apos;s payroll team or a registered tax consultant before filing.
        </p>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-bold text-neutral-900 mt-12 mb-4 leading-snug">
      {children}
    </h2>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <div className="space-y-4 text-neutral-700 leading-relaxed text-[15px]">{children}</div>;
}

function Callout({ children, variant }: { children: React.ReactNode; variant?: "highlight" }) {
  if (variant === "highlight") {
    return (
      <div className="my-4 px-5 py-3 rounded-xl bg-[#E4FF70] text-neutral-900 font-semibold text-base">
        {children}
      </div>
    );
  }
  return (
    <div className="my-4 px-5 py-3 rounded-xl bg-neutral-100 text-neutral-700 text-sm">
      {children}
    </div>
  );
}

function StepBlock({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 mt-6 first:mt-0">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-neutral-900 text-white text-xs font-bold flex items-center justify-center mt-0.5">
        {number}
      </div>
      <div className="flex-1 text-neutral-700 text-[15px] leading-relaxed">
        <p className="font-semibold text-neutral-900 mb-1">{title}</p>
        {children}
      </div>
    </div>
  );
}

function ActionItem({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-neutral-900 text-neutral-900 text-xs font-bold flex items-center justify-center mt-0.5">
        {number}
      </div>
      <p className="text-[15px] text-neutral-700 leading-relaxed">
        <strong className="text-neutral-900">{title}</strong> {children}
      </p>
    </div>
  );
}

function SalaryCTA() {
  return (
    <div className="my-10 rounded-xl border border-neutral-200 bg-[#fcfcfa] overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-100">
        <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
          While we&apos;re on hidden information
        </p>
        <p className="text-base font-semibold text-neutral-900 leading-snug">
          Do you actually know what your colleagues at other companies are earning?
        </p>
      </div>
      <div className="px-6 py-5">
        <p className="text-sm text-neutral-600 leading-relaxed mb-4">
          The same information gap that hides tax adjustments from engineers also hides salaries. Takhleeq is a
          verified salary database built specifically for the Pakistani tech market, with data across{" "}
          <strong className="text-neutral-800">45+ companies</strong> including Arbisoft, Systems Limited,
          Netsol, Teradata, and more. Every submission is reviewed before it goes live.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/companies"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700 transition-colors"
          >
            Browse salaries by company
          </Link>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-200 text-neutral-700 text-sm font-medium hover:border-neutral-300 hover:bg-neutral-50 transition-colors"
          >
            How is this different from Glassdoor?
          </Link>
        </div>
      </div>
    </div>
  );
}
