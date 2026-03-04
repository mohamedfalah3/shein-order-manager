import { ShoppingBag, Database, Key, Terminal, ExternalLink, Copy, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" title="Copy">
      {copied ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} className="text-gray-400" />}
    </button>
  );
}

export default function SetupPage() {
  const { dark, toggle } = useTheme();

  const steps = [
    {
      icon: Database,
      title: '1. Create a Supabase Project',
      description: 'Go to supabase.com, create a free account and a new project.',
      link: 'https://supabase.com',
    },
    {
      icon: Terminal,
      title: '2. Run the SQL Schema',
      description: 'In your Supabase dashboard, go to SQL Editor and run the contents of:',
      code: 'supabase/schema.sql',
    },
    {
      icon: Key,
      title: '3. Add Your API Keys',
      description: 'Go to Settings → API in Supabase. Copy the Project URL and anon key. Then edit your .env file:',
      code: `VITE_SUPABASE_URL=https://your-project.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key`,
    },
    {
      icon: Terminal,
      title: '4. Restart the Dev Server',
      description: 'After updating .env, restart:',
      code: 'npm run dev',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4 py-12 transition-colors">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-500/25">
            <ShoppingBag className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            SHEIN Order Manager
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Complete the setup below to get started
          </p>
          <button
            onClick={toggle}
            className="mt-3 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 underline transition-colors"
          >
            {dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={i}
                className="card p-5 animate-slide-up"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-900/20 shrink-0">
                    <Icon size={20} className="text-brand-600 dark:text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {step.description}
                    </p>
                    {step.code && (
                      <div className="mt-2 bg-gray-900 dark:bg-gray-800 rounded-lg p-3 flex items-start justify-between gap-2">
                        <code className="text-xs text-green-400 font-mono whitespace-pre-wrap break-all">
                          {step.code}
                        </code>
                        <CopyButton text={step.code} />
                      </div>
                    )}
                    {step.link && (
                      <a
                        href={step.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-brand-600 dark:text-brand-400 hover:underline mt-2 font-medium"
                      >
                        Open Supabase <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl animate-fade-in" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
          <p className="text-sm text-amber-800 dark:text-amber-300">
            <strong>Note:</strong> This page appears because your <code className="bg-amber-100 dark:bg-amber-900/40 px-1.5 py-0.5 rounded text-xs font-mono">.env</code> file
            doesn't have valid Supabase credentials yet. Once you add them and restart, the login page will appear automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
