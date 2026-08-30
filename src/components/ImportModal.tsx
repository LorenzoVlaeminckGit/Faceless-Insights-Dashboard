import { useState, useEffect, useRef } from 'react';
import { Channel } from '../types';
import { X, Upload, Info, Database, Loader2, HelpCircle, CheckCircle, AlertCircle, FileText, ChevronDown, ChevronUp, Download } from 'lucide-react';
import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (channels: Channel[], mode: 'append' | 'overwrite') => void;
  existingChannels?: Channel[];
}

export function ImportModal({ isOpen, onClose, onImport, existingChannels = [] }: ImportModalProps) {
  const [importText, setImportText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isImportingNotion, setIsImportingNotion] = useState(false);
  const [showNotionGuide, setShowNotionGuide] = useState(false);
  const [notionStatus, setNotionStatus] = useState<{ configured: boolean; hasApiKey: boolean; hasDatabaseId: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/notion/status')
        .then(res => res.json())
        .then(data => setNotionStatus(data))
        .catch(() => setNotionStatus(null));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNotionImport = async (mode: 'append' | 'overwrite') => {
    setError(null);
    setSuccessMsg(null);
    setIsImportingNotion(true);
    try {
      const res = await fetch('/api/notion/channels');
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch from Notion');
      }

      if (data.channels && data.channels.length > 0) {
        onImport(data.channels, mode);
        setSuccessMsg(`Successfully imported ${data.channels.length} channel(s) from Notion!`);
        setTimeout(() => {
          close();
        }, 1200);
      } else {
        setError('No channels found in the Notion database. Make sure your database contains rows.');
      }
    } catch (err: any) {
      setError(`Notion Sync Error: ${err.message}`);
    } finally {
      setIsImportingNotion(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setImportText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    if (existingChannels.length === 0) {
      setError('No channels available to export.');
      return;
    }

    const csvData = existingChannels.map(c => ({
      'Channel Name': c.name,
      'Platform': c.platform,
      'Niche': c.niche,
      'Subscriber Count': c.subscriberCount,
      'Monthly Views': c.monthlyViews,
      'Monthly Revenue Est.': c.monthlyRevenueEst,
      'Monetized?': c.isMonetized,
      'Posting Frequency': c.postingFrequency,
      'Reference Link': c.referenceLink || '',
      'Strategy Notes': c.strategyNotes || '',
      'Last Updated': c.lastUpdated
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `channels-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const processImport = (mode: 'append' | 'overwrite') => {
    setError(null);
    setSuccessMsg(null);
    if (!importText.trim()) {
      setError('Please paste JSON/CSV data or select a file.');
      return;
    }

    try {
      if (importText.trim().startsWith('[') || importText.trim().startsWith('{')) {
        const parsed = JSON.parse(importText);
        const dataArray = Array.isArray(parsed) ? parsed : [parsed];
        
        const validData = dataArray.map(item => ({
           id: item.id || uuidv4(),
           name: item.name || 'Unknown',
           platform: item.platform || 'YouTube',
           niche: item.niche || 'Other',
           subscriberCount: Number(item.subscriberCount) || 0,
           monthlyViews: Number(item.monthlyViews) || 0,
           monthlyRevenueEst: Number(item.monthlyRevenueEst) || 0,
           isMonetized: Boolean(item.isMonetized),
           postingFrequency: item.postingFrequency || 'Weekly',
           referenceLink: item.referenceLink || '',
           strategyNotes: item.strategyNotes || '',
           imageUrl: item.imageUrl || '',
           lastUpdated: item.lastUpdated || new Date().toISOString()
        })) as Channel[];

        onImport(validData, mode);
        close();
      } else {
        Papa.parse(importText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
             const mappedData = results.data.map((row: any) => ({
                 id: uuidv4(),
                 name: row['Channel Name'] || row.name || row['Channel'] || 'Unknown',
                 platform: row['Platform'] || row.platform || 'YouTube',
                 niche: row['Niche'] || row.niche || 'Other',
                 subscriberCount: Number(row['Subscriber Count'] || row.subscriberCount || row['Subscribers']) || 0,
                 monthlyViews: Number(row['Monthly Views'] || row.monthlyViews || row['Views']) || 0,
                 monthlyRevenueEst: Number(row['Monthly Revenue Est.'] || row.monthlyRevenueEst || row['Revenue']) || 0,
                 isMonetized: String(row['Monetized?'] || row.isMonetized || row['Monetized']).toLowerCase() === 'true',
                 postingFrequency: row['Posting Frequency'] || row.postingFrequency || row['Frequency'] || 'Weekly',
                 referenceLink: row['Reference Link'] || row.referenceLink || row['Link'] || '',
                 strategyNotes: row['Strategy Notes'] || row.strategyNotes || row['Notes'] || '',
                 lastUpdated: new Date().toISOString()
             })) as Channel[];

             if(mappedData.length > 0) {
                 onImport(mappedData, mode);
                 close();
             } else {
                 setError('Could not parse CSV data. Please check headers.');
             }
          },
          error: (err: any) => {
             setError(`CSV Parsing Error: ${err.message}`);
          }
        });
      }
    } catch (e: any) {
      setError(`Import error: ${e.message}`);
    }
  };

  const close = () => {
      setImportText('');
      setError(null);
      setSuccessMsg(null);
      onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 dark:bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl shadow-2xl p-6 md:p-8 my-8 max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Import &amp; Sync Data
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Connect your Notion database or import CSV/JSON
              </p>
            </div>
          </div>
          <button 
            onClick={close}
            className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs rounded-xl flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl flex items-start gap-2.5">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Notion Import Section */}
        <div className="mb-6 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/60 shadow-xs space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200 dark:border-zinc-700/60 shrink-0">
                <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">Notion Database Integration</h3>
                  {notionStatus?.configured ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Connected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Setup Required
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Pull channels automatically from your Notion database
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNotionImport('append')}
                disabled={isImportingNotion}
                className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center shadow-xs"
              >
                {isImportingNotion && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                Sync (Append)
              </button>
              <button
                onClick={() => handleNotionImport('overwrite')}
                disabled={isImportingNotion}
                className="px-3 py-1.5 text-xs font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50 flex items-center"
              >
                Overwrite All
              </button>
            </div>
          </div>

          {/* Toggle Notion Instructions */}
          <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
            <button
              onClick={() => setShowNotionGuide(!showNotionGuide)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Where to find NOTION_API_KEY &amp; NOTION_DATABASE_ID?
              {showNotionGuide ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
            </button>

            {showNotionGuide && (
              <div className="mt-3 p-3 bg-white dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs space-y-2.5 text-zinc-600 dark:text-zinc-300 leading-relaxed">
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">1. NOTION_API_KEY (Internal Integration Secret):</p>
                  <p>Visit <a href="https://www.notion.so/my-integrations" target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline font-medium">notion.so/my-integrations</a>, click <strong>"+ New integration"</strong>, name it (e.g. <em>Channel Tracker</em>), and copy the <strong>Internal Integration Secret</strong> (starts with <code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">secret_...</code>).</p>
                </div>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">2. Connect Integration to Database:</p>
                  <p>Open your Notion channel database page, click the <strong>"..."</strong> menu in top-right &rarr; <strong>Connections</strong> &rarr; select your newly created integration.</p>
                </div>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">3. NOTION_DATABASE_ID:</p>
                  <p>Copy your database page URL. The Database ID is the 32-character code between your workspace name and the question mark:</p>
                  <code className="block mt-1 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded font-mono text-[11px] text-zinc-700 dark:text-zinc-300 overflow-x-auto">
                    https://notion.so/workspace/<span className="text-indigo-600 dark:text-indigo-400 font-bold">a1b2c3d4e5f678901234567890abcdef</span>?v=...
                  </code>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="h-px bg-zinc-200 dark:bg-zinc-800 flex-1" />
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Or Manual Import &amp; Export</span>
          <div className="h-px bg-zinc-200 dark:bg-zinc-800 flex-1" />
        </div>

        {/* File and Export Actions */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <input 
              type="file" 
              ref={fileInputRef} 
              accept=".csv,.json" 
              onChange={handleFileUpload} 
              className="hidden" 
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 text-xs font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              Upload .CSV or .JSON file
            </button>
          </div>

          {existingChannels.length > 0 && (
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export Channels (CSV)
            </button>
          )}
        </div>

        <textarea 
            rows={6}
            value={importText}
            onChange={e => setImportText(e.target.value)}
            placeholder="Paste your JSON or CSV data here..."
            className="w-full bg-zinc-50 dark:bg-zinc-950 font-mono text-xs border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-3 text-zinc-800 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y mb-6"
            spellCheck={false}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
             <button 
                onClick={() => processImport('append')}
                className="px-4 py-2 text-xs font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-lg transition-colors"
                title="Add to existing channels"
              >
                Append Data
              </button>
              <button 
                onClick={() => processImport('overwrite')}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center shadow-md shadow-indigo-500/20"
                title="Replace all existing channels"
              >
                Overwrite All
              </button>
        </div>

      </div>
    </div>
  );
}

