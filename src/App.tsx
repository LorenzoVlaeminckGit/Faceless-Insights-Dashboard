import { useState, useMemo, useEffect } from 'react';
import { Channel, PipelineItem, ContentFormat } from './types';
import { mockChannels } from './data/mockData';
import { mockPipelineItems } from './data/mockPipeline';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DashboardHeader, DashboardView } from './components/DashboardHeader';
import { KPICards } from './components/KPICards';
import { FilterBar } from './components/FilterBar';
import { ChannelGrid } from './components/ChannelGrid';
import { ChannelModal } from './components/ChannelModal';
import { AddEditModal } from './components/AddEditModal';
import { ImportModal } from './components/ImportModal';
import { ProductionPipeline } from './components/ProductionPipeline';
import { RPMCalculator } from './components/RPMCalculator';
import { ChannelCompareModal } from './components/ChannelCompareModal';
import { AIGeneratorModal } from './components/AIGeneratorModal';
import { Ghost, CheckCircle2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';

export default function App() {
  const [channels, setChannels] = useLocalStorage<Channel[]>('faceless-channels', mockChannels);
  const [pipeline, setPipeline] = useLocalStorage<PipelineItem[]>('faceless-pipeline-tasks', mockPipelineItems);
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>('theme-dark', true);
  
  const [currentView, setCurrentView] = useState<DashboardView>('portfolio');

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // State for modals
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [isViewing, setIsViewing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  
  // Comparative analysis state
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareSelectedIds, setCompareSelectedIds] = useState<string[]>([]);

  // AI Content Studio modal state
  const [isAIStudioOpen, setIsAIStudioOpen] = useState(false);
  const [aiStudioChannelId, setAiStudioChannelId] = useState<string | undefined>(undefined);

  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({message, type});
    setTimeout(() => setToast(null), 3000);
  };

  // Filter & Sort State
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [nicheFilter, setNicheFilter] = useState('All');
  const [monetizedFilter, setMonetizedFilter] = useState('All');
  const [sortBy, setSortBy] = useState('subs-desc');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Toggle compare selection
  const handleToggleCompare = (id: string) => {
    if (compareSelectedIds.includes(id)) {
      setCompareSelectedIds(compareSelectedIds.filter(item => item !== id));
    } else {
      if (compareSelectedIds.length >= 3) {
        setCompareSelectedIds([...compareSelectedIds.slice(1), id]);
      } else {
        setCompareSelectedIds([...compareSelectedIds, id]);
      }
    }
  };

  // Derived filtered channels
  const filteredChannels = useMemo(() => {
    return channels
      .filter((c) => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              c.niche.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              c.platform.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPlatform = platformFilter === 'All' || c.platform === platformFilter;
        const matchesNiche = nicheFilter === 'All' || c.niche === nicheFilter;
        const matchesMonetized = monetizedFilter === 'All' ? true : 
                                 monetizedFilter === 'Monetized' ? c.isMonetized : !c.isMonetized;
        const matchesFavorites = favoritesOnly ? !!c.isFavorite : true;
        
        return matchesSearch && matchesPlatform && matchesNiche && matchesMonetized && matchesFavorites;
      })
      .sort((a, b) => {
        const getRPM = (ch: Channel) => ch.monthlyViews > 0 ? (ch.monthlyRevenueEst / (ch.monthlyViews / 1000)) : 0;
        switch (sortBy) {
          case 'subs-desc': return b.subscriberCount - a.subscriberCount;
          case 'subs-asc': return a.subscriberCount - b.subscriberCount;
          case 'views-desc': return b.monthlyViews - a.monthlyViews;
          case 'rev-desc': return b.monthlyRevenueEst - a.monthlyRevenueEst;
          case 'rpm-desc': return getRPM(b) - getRPM(a);
          case 'recent': return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
          default: return 0;
        }
      });
  }, [channels, searchTerm, platformFilter, nicheFilter, monetizedFilter, sortBy, favoritesOnly]);

  const handleSaveChannel = (channel: Channel) => {
    setChannels(prev => {
      const exists = prev.find(c => c.id === channel.id);
      if (exists) {
        return prev.map(c => c.id === channel.id ? channel : c);
      }
      return [...prev, channel];
    });
    setIsEditing(false);
    setSelectedChannel(null);
    showToast('Channel saved successfully');
  };

  const handleImportChannels = (newChannels: Channel[], mode: 'append' | 'overwrite') => {
    if (mode === 'overwrite') {
      setChannels(newChannels);
    } else {
      setChannels(prev => {
         const prevIds = new Set(prev.map(c => c.id));
         const uniqueNew = newChannels.filter(c => !prevIds.has(c.id));
         return [...prev, ...uniqueNew];
      });
    }
    showToast(`Successfully imported ${newChannels.length} channels`);
  };

  const handleQuickUpdate = (channelId: string, updates: Partial<Channel>, silent: boolean = false) => {
    setChannels(prev => prev.map(c => c.id === channelId ? { ...c, ...updates, lastUpdated: new Date().toISOString() } : c));
    if (selectedChannel && selectedChannel.id === channelId) {
      setSelectedChannel(prev => prev ? { ...prev, ...updates, lastUpdated: new Date().toISOString() } : null);
    }
    if (!silent) {
      showToast('Quick details updated successfully');
    }
  };

  const handleOpenEdit = (channel: Channel) => {
     setSelectedChannel(channel);
     setIsViewing(false);
     setIsEditing(true);
  };

  const handleDeleteChannel = (channelId: string) => {
    setChannels(prev => prev.filter(c => c.id !== channelId));
    setPipeline(prev => prev.filter(p => p.channelId !== channelId));
    if (selectedChannel && selectedChannel.id === channelId) {
      setSelectedChannel(null);
      setIsViewing(false);
    }
    showToast('Channel deleted');
  };

  const handleAddAITaskToPipeline = (title: string, channelId: string, format: ContentFormat, notes?: string) => {
    const newTask: PipelineItem = {
      id: uuidv4(),
      channelId: channelId || channels[0]?.id || '1',
      title,
      stage: 'idea',
      format,
      dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      notes: notes || 'Created via AI Studio',
      createdDate: new Date().toISOString()
    };
    setPipeline(prev => [newTask, ...prev]);
    showToast(`Added "${title}" to production pipeline!`);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-200 selection:bg-indigo-500/30 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="flex items-center gap-2 mb-2 text-indigo-600 dark:text-indigo-400">
           <Ghost className="w-5 h-5" />
           <span className="font-semibold tracking-wide uppercase text-sm">Faceless Tracker Pro</span>
        </div>

        <DashboardHeader 
          currentView={currentView}
          onViewChange={setCurrentView}
          onAdd={() => { setSelectedChannel(null); setIsEditing(true); }}
          onImport={() => setIsImporting(true)}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenAIStudio={() => { setAiStudioChannelId(undefined); setIsAIStudioOpen(true); }}
          compareCount={compareSelectedIds.length}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        />

        {/* View Routing */}
        {currentView === 'portfolio' && (
          <div>
            <KPICards 
              channels={channels} 
              onChannelClick={(c) => { setSelectedChannel(c); setIsViewing(true); }}
            />

            <FilterBar 
              searchTerm={searchTerm} setSearchTerm={setSearchTerm}
              platformFilter={platformFilter} setPlatformFilter={setPlatformFilter}
              nicheFilter={nicheFilter} setNicheFilter={setNicheFilter}
              monetizedFilter={monetizedFilter} setMonetizedFilter={setMonetizedFilter}
              sortBy={sortBy} setSortBy={setSortBy}
              favoritesOnly={favoritesOnly} setFavoritesOnly={setFavoritesOnly}
            />

            <ChannelGrid 
              channels={filteredChannels}
              filterKey={`${platformFilter}-${nicheFilter}-${monetizedFilter}-${sortBy}-${searchTerm}-${favoritesOnly}`}
              onChannelClick={(c) => { setSelectedChannel(c); setIsViewing(true); }}
              onQuickUpdate={handleQuickUpdate}
              onSelectCompare={handleToggleCompare}
              selectedCompareIds={compareSelectedIds}
            />
          </div>
        )}

        {currentView === 'pipeline' && (
          <ProductionPipeline
            channels={channels}
            pipeline={pipeline}
            onUpdatePipeline={setPipeline}
            onOpenAIGenerator={(channelId) => {
              setAiStudioChannelId(channelId);
              setIsAIStudioOpen(true);
            }}
          />
        )}

        {currentView === 'calculator' && (
          <RPMCalculator />
        )}

      </div>

      {/* Floating Notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 bg-zinc-900 dark:bg-white text-zinc-50 dark:text-zinc-900 rounded-xl shadow-2xl"
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 dark:text-emerald-500" />
            ) : (
              <Info className="w-5 h-5 text-indigo-400 dark:text-indigo-500" />
            )}
            <p className="text-sm font-medium">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Channel Details & Strategy Modal */}
      {selectedChannel && isViewing && (
        <ChannelModal 
          channel={selectedChannel}
          isOpen={isViewing}
          onClose={() => { setIsViewing(false); setSelectedChannel(null); }}
          onEdit={handleOpenEdit}
          onQuickUpdate={handleQuickUpdate}
          onDelete={handleDeleteChannel}
        />
      )}

      {/* Add / Edit Channel Modal */}
      {isEditing && (
        <AddEditModal 
          isOpen={isEditing}
          onClose={() => { setIsEditing(false); setSelectedChannel(null); }}
          onSave={handleSaveChannel}
          channelToEdit={selectedChannel}
        />
      )}

      {/* Notion & File Import/Sync Modal */}
      {isImporting && (
        <ImportModal 
          isOpen={isImporting}
          onClose={() => setIsImporting(false)}
          onImport={handleImportChannels}
          existingChannels={channels}
        />
      )}

      {/* Side-by-Side Channel Compare Modal */}
      {isCompareOpen && (
        <ChannelCompareModal
          channels={channels}
          selectedIds={compareSelectedIds.length >= 2 ? compareSelectedIds : channels.slice(0, 3).map(c => c.id)}
          isOpen={isCompareOpen}
          onClose={() => setIsCompareOpen(false)}
        />
      )}

      {/* AI Faceless Content Studio & Hook Generator */}
      {isAIStudioOpen && (
        <AIGeneratorModal
          isOpen={isAIStudioOpen}
          onClose={() => setIsAIStudioOpen(false)}
          channels={channels}
          initialChannelId={aiStudioChannelId}
          onAddToPipeline={handleAddAITaskToPipeline}
        />
      )}
    </div>
  );
}

