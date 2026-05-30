'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button, Input, Textarea, Card } from '@/components/ui';
import { api } from '@/lib/api';

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    industry: '',
    targetAudience: '',
    budgetRange: '',
    timeline: '',
    techPreferences: '',
    complianceRequirements: '',
  });

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const project = await api<{ id: string }>('/projects', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">New Project</h1>
        <p className="text-muted text-sm mb-8">Describe your software or business idea. Our AI company will transform it into a complete blueprint.</p>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Project Title *</label>
              <Input value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="e.g. AI-Powered Fitness Coach" required />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Your Idea *</label>
              <Textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Describe your product idea in detail — what problem it solves, who it's for, key features..."
                required
                className="min-h-[160px]"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Industry</label>
                <Input value={form.industry} onChange={(e) => update('industry', e.target.value)} placeholder="HealthTech" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Target Audience</label>
                <Input value={form.targetAudience} onChange={(e) => update('targetAudience', e.target.value)} placeholder="Fitness enthusiasts 25-45" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Budget Range</label>
                <Input value={form.budgetRange} onChange={(e) => update('budgetRange', e.target.value)} placeholder="$50k - $200k" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Timeline</label>
                <Input value={form.timeline} onChange={(e) => update('timeline', e.target.value)} placeholder="6 months MVP" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tech Preferences</label>
              <Input value={form.techPreferences} onChange={(e) => update('techPreferences', e.target.value)} placeholder="Next.js, NestJS, PostgreSQL" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Compliance Requirements</label>
              <Input value={form.complianceRequirements} onChange={(e) => update('complianceRequirements', e.target.value)} placeholder="GDPR, HIPAA" />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating...' : 'Create Project'}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
