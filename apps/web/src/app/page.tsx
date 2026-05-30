import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui';
import { Building2, Bot, FileText, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <section className="max-w-6xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm text-muted mb-8">
            <Bot className="h-4 w-4" />
            Multi-Agent AI Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Your AI Software
            <br />
            <span className="text-primary">Company OS</span>
          </h1>
          <p className="text-lg text-muted max-w-2xl mx-auto mb-10">
            Submit a raw business idea and watch AI agents — CEO, Investor, PM, Architect, Developers, QA, Security, and DevOps — collaborate to produce a complete implementation-ready project blueprint.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg">Open App</Button>
            </Link>
            <Link href="/login">
              <Button variant="secondary" size="lg">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button variant="ghost" size="lg">Create Account</Button>
            </Link>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Building2, title: '9 AI Agents', desc: 'CEO to DevOps — full company simulation' },
            { icon: Zap, title: 'Automated Pipeline', desc: 'Temporal-powered workflow with retries' },
            { icon: FileText, title: 'Rich Exports', desc: 'PDF, Markdown, and Jira CSV' },
            { icon: Bot, title: 'Version History', desc: 'Track every agent output and AI cost' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6">
              <Icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted">{desc}</p>
            </div>
          ))}
        </section>

        <section className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-center mb-10">Agent Pipeline</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {['CEO', 'Investor', 'PM', 'Architect', 'Frontend', 'Backend', 'QA', 'Security', 'DevOps'].map((agent, i) => (
              <div key={agent} className="flex items-center gap-2">
                <span className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm">{agent}</span>
                {i < 8 && <span className="text-muted">→</span>}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
