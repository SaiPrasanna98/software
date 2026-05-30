'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Button, Card, Badge } from '@/components/ui';
import { api, clearTokens, ApiError, getApiErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Plus, FolderOpen } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  currentAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Project[]>('/projects')
      .then(setProjects)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          clearTokens();
          return;
        }
        setError(getApiErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Projects</h1>
            <p className="text-muted text-sm mt-1">Your AI-generated product blueprints</p>
          </div>
          <Link href="/projects/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </Link>
        </div>

        {error && (
          <Card className="mb-6 border-red-500/50 bg-red-500/10">
            <p className="text-sm text-red-300">{error}</p>
            <p className="text-xs text-muted mt-2">
              Make sure Terminal 1 is running: <code className="text-foreground">npm run dev:api</code>
            </p>
          </Card>
        )}

        {loading ? (
          <p className="text-muted">Loading projects...</p>
        ) : projects.length === 0 && !error ? (
          <Card className="text-center py-16">
            <FolderOpen className="h-12 w-12 text-muted mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">No projects yet</h2>
            <p className="text-muted text-sm mb-6">Create your first project to start the AI company workflow</p>
            <Link href="/projects/new">
              <Button>Create Project</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-4">
            {projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{project.title}</h3>
                      <p className="text-muted text-sm mt-1 line-clamp-2">{project.description}</p>
                      <p className="text-xs text-muted mt-3">Updated {formatDate(project.updatedAt)}</p>
                    </div>
                    <Badge status={project.status} />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
