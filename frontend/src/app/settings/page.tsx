'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import LuxuryDashboardLayout from '@/components/layout/LuxuryDashboardLayout';
import { LuxuryCard, LuxuryCardContent } from '@/components/ui/LuxuryCard';
import { LuxuryButton } from '@/components/ui/LuxuryButton';
import CompactChatWidget from '@/components/chat/CompactChatWidget';
import { cn, getBackendUrl } from '@/lib/utils';
import { Check, Copy, Globe, Terminal, Wrench } from 'lucide-react';

const MCP_TOOLS = [
  { name: 'todo_list_tasks', desc: 'List tasks with filters/search/pagination' },
  { name: 'todo_get_task', desc: 'Fetch one task by id' },
  { name: 'todo_summary', desc: 'Task counts (total/active/completed/overdue)' },
  { name: 'todo_create_task', desc: 'Create a task' },
  { name: 'todo_update_task', desc: 'Update task fields' },
  { name: 'todo_complete_task', desc: 'Mark task completed' },
  { name: 'todo_reopen_task', desc: 'Reopen a completed task' },
  { name: 'todo_delete_task', desc: 'Delete a task permanently' },
  { name: 'todo_search_documents', desc: 'Semantic search your indexed documents' },
  { name: 'todo_ask_documents', desc: 'Ask a question grounded in your documents' },
];

export default function SettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [copied, setCopied] = useState<string | null>(null);
  const [mcpEndpoint, setMcpEndpoint] = useState('http://localhost:8001/mcp');
  const [showToken, setShowToken] = useState(false);
  const [token, setToken] = useState('');

  const isGuest = user?.role === 'guest';

  useEffect(() => {
    setToken(localStorage.getItem('auth_token') || '');
  }, []);

  useEffect(() => {
    const backend = getBackendUrl();
    if (backend) {
      const derived = backend.replace(/:8000(\/|$)/, ':8001$1').replace(/\/$/, '') + '/mcp';
      setMcpEndpoint(derived.includes(':8001') ? derived : 'http://localhost:8001/mcp');
    }
  }, []);

  const mcpConfig = useMemo(() => JSON.stringify({
    mcpServers: {
      todoflow: {
        url: mcpEndpoint,
        transport: 'streamable-http',
        headers: {
          Authorization: `Bearer ${token || '<YOUR_ACCESS_TOKEN>'}`,
        },
      },
    },
  }, null, 2), [mcpEndpoint, token]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  };
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, authLoading, router]);

  // Show a loader while checking authentication to prevent hydration mismatch
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  // If not authenticated after loading, render nothing as redirect has already happened
  if (!isAuthenticated) {
    return null;
  }

  return (
    <LuxuryDashboardLayout
      user={user || null}
      onLogout={logout}
    >
      <div className="space-y-10">
        {/* Page Header */}
        <div className="flex flex-col gap-2 border-b border-stone-200 dark:border-stone-800 pb-8">
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-emerald-500 rounded-full" />
            <span className="text-[10px] font-mono font-bold text-stone-500 tracking-[0.3em] uppercase">Control_Center / Settings</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white uppercase">System Configuration</h1>
          <p className="text-stone-500 text-xs font-light uppercase tracking-widest leading-relaxed">
            Manage your environment parameters and security credentials.
          </p>
        </div>

        {/* Settings Content */}
        <div className="grid grid-cols-1 gap-8">
          {/* Profile Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <span className="text-[9px] font-mono text-stone-600 uppercase tracking-widest">Profile_Identity</span>
              <div className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
            </div>
            <LuxuryCard variant="default">
              <LuxuryCardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">
                      Display_Name
                    </label>
                    <input
                      type="text"
                      aria-label="Display name"
                      defaultValue={user?.name || user?.email?.split('@')[0] || ''}
                      className="w-full px-4 py-2.5 bg-white dark:bg-[#141414] border border-stone-300 dark:border-stone-800 rounded-[4px] text-stone-900 dark:text-white text-sm focus:outline-none focus:border-emerald-600/60 transition-colors"
                      placeholder="identity_01"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">
                      Security_Email
                    </label>
                    <input
                      type="email"
                      aria-label="Security email"
                      defaultValue={user?.email || ''}
                      className="w-full px-4 py-2.5 bg-stone-100 dark:bg-[#0a0a0a] border border-stone-200 dark:border-stone-900 rounded-[4px] text-stone-500 dark:text-stone-500 text-sm cursor-not-allowed opacity-60"
                      readOnly
                      disabled
                    />
                  </div>
                </div>
              </LuxuryCardContent>
            </LuxuryCard>
          </div>

          {/* MCP Server */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <span className="text-[9px] font-mono text-stone-600 uppercase tracking-widest">MCP_Server</span>
              <div className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
            </div>
            <LuxuryCard variant="default">
              <LuxuryCardContent>
                {isGuest ? (
                  <div className="border border-amber-500/30 bg-amber-500/5 rounded-[4px] p-4">
                    <p className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">Authentication required</p>
                    <p className="mt-2 text-sm text-stone-500">
                      MCP access is available only for authenticated accounts. Sign in to generate your personal MCP connection config.
                    </p>
                    <a href="/auth/login" className="inline-flex mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-[#0a0a0a] text-[10px] font-mono font-bold uppercase tracking-widest rounded-[4px] transition-colors">
                      Sign_In
                    </a>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Wrench className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
                          <h3 className="text-sm font-bold text-stone-900 dark:text-white uppercase tracking-wide">TodoFlow MCP (Streamable HTTP)</h3>
                        </div>
                        <p className="text-xs text-stone-500 leading-relaxed max-w-2xl">
                          Connect TodoFlow to MCP-compatible webapps/clients. Identity is taken from your JWT bearer token (no user id in tool args). Guest tokens are rejected.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        <span className="text-stone-500">Per-user scoped</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">MCP_Endpoint_URL</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            aria-label="MCP endpoint URL"
                            value={mcpEndpoint}
                            onChange={(e) => setMcpEndpoint(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white dark:bg-[#141414] border border-stone-300 dark:border-stone-800 rounded-[4px] text-stone-900 dark:text-white text-xs font-mono focus:outline-none focus:border-emerald-600/60 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => copyText('url', mcpEndpoint)}
                            className="px-3 min-h-11 border border-stone-300 dark:border-stone-800 rounded-[4px] text-stone-500 hover:text-stone-900 dark:hover:text-white hover:border-stone-400 dark:hover:border-stone-700 transition-colors"
                            aria-label="Copy MCP endpoint URL"
                          >
                            {copied === 'url' ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                          </button>
                        </div>
                        <p className="text-[10px] font-mono text-stone-500 uppercase tracking-tighter">Run server: <span className="text-stone-400">python -m src.todo_mcp.mcp_http</span></p>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">Access_Token (Bearer)</label>
                        <div className="flex gap-2">
                          <input
                            type={showToken ? 'text' : 'password'}
                            aria-label="MCP access token"
                            value={token}
                            readOnly
                            className="w-full px-4 py-2.5 bg-stone-100 dark:bg-[#0a0a0a] border border-stone-200 dark:border-stone-900 rounded-[4px] text-stone-600 dark:text-stone-400 text-xs font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowToken(v => !v)}
                            className="px-3 min-h-11 border border-stone-300 dark:border-stone-800 rounded-[4px] text-[10px] font-mono uppercase tracking-widest text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
                          >
                            {showToken ? 'Hide' : 'Show'}
                          </button>
                          <button
                            type="button"
                            onClick={() => copyText('token', token)}
                            className="px-3 min-h-11 border border-stone-300 dark:border-stone-800 rounded-[4px] text-stone-500 hover:text-stone-900 dark:hover:text-white hover:border-stone-400 dark:hover:border-stone-700 transition-colors"
                            aria-label="Copy access token"
                          >
                            {copied === 'token' ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                          </button>
                        </div>
                        <p className="text-[10px] font-mono text-stone-500 uppercase tracking-tighter">Uses your current TodoFlow session JWT.</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">Client_Config (JSON)</label>
                        <button
                          type="button"
                          onClick={() => copyText('config', mcpConfig)}
                          className="inline-flex items-center gap-2 px-3 py-2 border border-stone-300 dark:border-stone-800 rounded-[4px] text-[10px] font-mono uppercase tracking-widest text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
                        >
                          {copied === 'config' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                          {copied === 'config' ? 'Copied' : 'Copy_Config'}
                        </button>
                      </div>
                      <pre className="w-full overflow-x-auto p-4 bg-stone-100 dark:bg-[#0a0a0a] border border-stone-200 dark:border-stone-900 rounded-[4px] text-[11px] leading-relaxed text-stone-700 dark:text-stone-300 font-mono">
{mcpConfig}
                      </pre>
                      <p className="text-[10px] font-mono text-stone-500 uppercase tracking-tighter">
                        Paste into an MCP-capable webapp/client that supports Streamable HTTP + Bearer auth.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Globe className="h-3.5 w-3.5 text-stone-500" />
                        <span className="text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">Exposed_Tools</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {MCP_TOOLS.map((tool) => (
                          <div key={tool.name} className="p-3 bg-white dark:bg-[#141414] border border-stone-200 dark:border-stone-800 rounded-[4px]">
                            <p className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-tight">{tool.name}</p>
                            <p className="mt-1 text-[11px] text-stone-500">{tool.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border border-stone-200 dark:border-stone-800 rounded-[4px] p-4 bg-stone-50 dark:bg-[#111111]">
                      <div className="flex items-start gap-3">
                        <Terminal className="h-4 w-4 text-stone-500 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono font-bold text-stone-600 dark:text-stone-300 uppercase tracking-widest">Local_Run</p>
                          <p className="text-[11px] text-stone-500 font-mono">python -m src.todo_mcp.mcp_http</p>
                          <p className="text-[11px] text-stone-500">Default: <span className="font-mono">http://127.0.0.1:8001/mcp</span>. The token is your normal TodoFlow access token.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </LuxuryCardContent>
            </LuxuryCard>
          </div>

          {/* Account Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <span className="text-[9px] font-mono text-stone-600 uppercase tracking-widest">Environment_Parameters</span>
              <div className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
            </div>
            <LuxuryCard variant="default">
              <LuxuryCardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">
                      Visual_Protocol (Theme)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['system', 'light', 'dark'] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setTheme(t)}
                          className={cn(
                            "py-2.5 px-2 rounded-[4px] border text-[10px] font-mono uppercase tracking-widest transition-all duration-200",
                            theme === t
                              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-500'
                              : 'border-stone-300 dark:border-stone-800 bg-white dark:bg-[#141414] text-stone-600 dark:text-stone-500 hover:border-stone-400 dark:hover:border-stone-700 hover:text-stone-800 dark:hover:text-stone-300'
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">
                      Telemetry_Signals
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-white dark:bg-[#141414] border border-stone-200 dark:border-stone-800 rounded-[4px]">
                        <span className="text-[10px] font-mono text-stone-600 dark:text-stone-300 uppercase tracking-tighter">Email_Alerts</span>
                        <div className="w-8 h-4 bg-emerald-500/20 border border-emerald-500/30 rounded-full relative flex items-center px-0.5">
                          <div className="w-3 h-3 bg-emerald-500 rounded-full translate-x-4" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-white dark:bg-[#141414] border border-stone-200 dark:border-stone-800 rounded-[4px]">
                        <span className="text-[10px] font-mono text-stone-600 dark:text-stone-300 uppercase tracking-tighter">Push_Notifications</span>
                        <div className="w-8 h-4 bg-emerald-500/20 border border-emerald-500/30 rounded-full relative flex items-center px-0.5">
                          <div className="w-3 h-3 bg-emerald-500 rounded-full translate-x-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </LuxuryCardContent>
            </LuxuryCard>
          </div>

          {/* Danger Zone */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <span className="text-[9px] font-mono text-red-900 dark:text-red-400 uppercase tracking-widest">Destructive_Operations</span>
              <div className="h-px flex-1 bg-red-900/20" />
            </div>
            <LuxuryCard className="border-red-900/30 bg-red-950/5">
              <LuxuryCardContent>
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-2">
                  <div className="space-y-1 text-center md:text-left">
                    <h3 className="text-xs font-mono font-bold text-red-500 tracking-[0.2em] uppercase">Terminate_Account</h3>
                    <p className="text-[10px] text-stone-600 font-light uppercase tracking-tighter">
                      Permanently purge all associated data and telemetry from the registry.
                    </p>
                  </div>
                  <button className="px-6 py-2.5 bg-red-600/10 border border-red-600/20 text-red-500 text-[10px] font-mono font-bold uppercase tracking-widest rounded-[4px] hover:bg-red-600 hover:text-white transition-all">
                    Execute Purge
                  </button>
                </div>
              </LuxuryCardContent>
            </LuxuryCard>
          </div>
        </div>

        {/* Global Action Matrix */}
        <div className="flex justify-end gap-4 pt-10 border-t border-stone-200 dark:border-stone-800">
          <LuxuryButton variant="outline" className="px-8">Reset_Changes</LuxuryButton>
          <LuxuryButton className="px-10">Commit_Configuration</LuxuryButton>
        </div>
      </div>
      <CompactChatWidget />
    </LuxuryDashboardLayout>
  );
}