import { Channel } from '../types';
import { ChannelCard } from './ChannelCard';
import { LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChannelGridProps {
  channels: Channel[];
  onChannelClick: (channel: Channel) => void;
  onQuickUpdate: (id: string, updates: Partial<Channel>) => void;
  filterKey?: string;
  onSelectCompare?: (id: string) => void;
  selectedCompareIds?: string[];
}

export function ChannelGrid({ channels, onChannelClick, onQuickUpdate, filterKey, onSelectCompare, selectedCompareIds = [] }: ChannelGridProps) {
  if (channels.length === 0) {
    return (
      <motion.div 
        key="empty-state"
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl"
      >
        <LayoutGrid className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-4" />
        <h3 className="text-xl font-medium text-zinc-800 dark:text-zinc-300 mb-2">No channels found</h3>
        <p className="text-zinc-500 max-w-sm">Try adjusting your search or filters, or add a new channel to start tracking.</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      layout
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      <AnimatePresence mode="popLayout">
        {channels.map((channel, index) => (
          <motion.div 
            key={`${channel.id}-${filterKey || ''}`}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            transition={{ 
              duration: 0.26, 
              ease: [0.25, 1, 0.5, 1],
              delay: Math.min(index * 0.025, 0.15)
            }}
          >
            <ChannelCard 
              channel={channel} 
              onClick={onChannelClick} 
              onQuickUpdate={onQuickUpdate}
              onSelectCompare={onSelectCompare}
              isCompareSelected={selectedCompareIds.includes(channel.id)}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

