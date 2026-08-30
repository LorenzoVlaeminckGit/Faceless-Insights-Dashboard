import React, { useState, useEffect } from 'react';
import { Channel, Platform, Niche, PostingFrequency } from '../types';
import { X, Save, Image as ImageIcon, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (channel: Channel) => void;
  channelToEdit?: Channel | null;
}

const defaultFormData: Omit<Channel, 'id' | 'lastUpdated'> = {
  name: '',
  platform: 'YouTube',
  niche: 'AI',
  subscriberCount: 0,
  monthlyViews: 0,
  monthlyRevenueEst: 0,
  isMonetized: false,
  postingFrequency: 'Weekly',
  referenceLink: '',
  strategyNotes: '',
  imageUrl: '',
};

export function AddEditModal({ isOpen, onClose, onSave, channelToEdit }: AddEditModalProps) {
  const [formData, setFormData] = useState(defaultFormData);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  useEffect(() => {
    if (channelToEdit) {
      setFormData(channelToEdit);
    } else {
      setFormData(defaultFormData);
    }
  }, [channelToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saveObj: Channel = {
      ...(channelToEdit ? channelToEdit : { id: uuidv4() }),
      ...formData,
      lastUpdated: new Date().toISOString(),
    } as Channel;
    
    onSave(saveObj);
  };

  const handleGenerateImage = async () => {
    const prompt = `A sleek minimal flat design logo avatar for a social media channel named "${formData.name || 'Channel'}" in the "${formData.niche || 'General'}" niche, vibrant but clean solid background, symmetrical, geometric.`;
    setIsGeneratingImage(true);
    try {
      const response = await fetch('/api/generate-icon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      if (!response.ok) throw new Error('Failed to generate image');
      const data = await response.json();
      if (data.imageUrl) {
        setFormData(prev => ({ ...prev, imageUrl: data.imageUrl }));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate AI placeholder icon');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleOpenStatus = (isOpen: boolean) => {
      if(!isOpen) {
          onClose();
          setTimeout(() => setFormData(defaultFormData), 200);
      }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto overflow-x-hidden bg-zinc-900/40 dark:bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl shadow-2xl p-6 md:p-8 animate-in slide-in-from-bottom-8 duration-300">
        
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {channelToEdit ? 'Edit Channel' : 'Add New Channel'}
          </h2>
          <button 
            onClick={() => handleOpenStatus(false)}
            className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-1 md:col-span-2 flex items-start gap-4 p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <div className="w-16 h-16 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden border border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
                {formData.imageUrl ? (
                  <img src={formData.imageUrl} alt="Profile Icon" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-zinc-400" />
                )}
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block mb-1">Profile Icon</label>
                <div className="flex gap-2">
                  <input 
                    type="url"
                    placeholder="https://..."
                    value={formData.imageUrl}
                    onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    className="flex-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateImage}
                    disabled={isGeneratingImage}
                    className="px-3 py-1.5 text-sm font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg transition-colors border border-indigo-200 dark:border-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 disabled:opacity-50 flex items-center shrink-0"
                  >
                    {isGeneratingImage ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-1" />}
                    {isGeneratingImage ? 'Generating...' : 'AI Generate'}
                  </button>
                </div>
                <p className="text-xs text-zinc-500 mt-1.5">Provide an image URL or use AI to generate a placeholder.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Channel Name *</label>
              <input 
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Platform</label>
              <select 
                value={formData.platform}
                onChange={e => setFormData({...formData, platform: e.target.value as Platform})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="YouTube">YouTube</option>
                <option value="TikTok">TikTok</option>
                <option value="Instagram">Instagram</option>
              </select>
            </div>

            <div className="space-y-2">
               <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Niche</label>
               <input 
                  type="text"
                  list="niches"
                  value={formData.niche}
                  onChange={e => setFormData({...formData, niche: e.target.value})}
                  className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
               />
               <datalist id="niches">
                 <option value="AI" />
                 <option value="Finance" />
                 <option value="History" />
                 <option value="Scary Stories" />
                 <option value="Tech" />
                 <option value="Health" />
                 <option value="Reddit Narrations" />
               </datalist>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Posting Frequency</label>
              <select 
                value={formData.postingFrequency}
                onChange={e => setFormData({...formData, postingFrequency: e.target.value as PostingFrequency})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Daily">Daily</option>
                <option value="2-3x/week">2-3x/week</option>
                <option value="Weekly">Weekly</option>
                <option value="Bi-weekly">Bi-weekly</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Subscribers / Followers</label>
              <input 
                type="number"
                min="0"
                value={formData.subscriberCount}
                onChange={e => setFormData({...formData, subscriberCount: parseInt(e.target.value) || 0})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Monthly Views</label>
              <input 
                type="number"
                min="0"
                value={formData.monthlyViews}
                onChange={e => setFormData({...formData, monthlyViews: parseInt(e.target.value) || 0})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

             <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Monthly Revenue Est. ($)</label>
              <input 
                type="number"
                min="0"
                step="0.01"
                value={formData.monthlyRevenueEst}
                onChange={e => setFormData({...formData, monthlyRevenueEst: parseFloat(e.target.value) || 0})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

             <div className="space-y-2 flex flex-col justify-end">
              <label className="flex items-center space-x-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 cursor-pointer h-[42px] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                <input 
                  type="checkbox"
                  checked={formData.isMonetized}
                  onChange={e => setFormData({...formData, isMonetized: e.target.checked})}
                  className="w-4 h-4 text-indigo-600 dark:text-indigo-500 rounded border-zinc-300 dark:border-zinc-700 focus:ring-indigo-500 bg-white dark:bg-zinc-900"
                />
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Is Monetized?</span>
              </label>
            </div>
          </div>

          <div className="space-y-2 mt-4">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Reference Link</label>
              <input 
                type="url"
                placeholder="https://youtube.com/..."
                value={formData.referenceLink}
                onChange={e => setFormData({...formData, referenceLink: e.target.value})}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
          </div>

          <div className="space-y-2 mt-4">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Strategy Notes</label>
              <textarea 
                rows={4}
                value={formData.strategyNotes}
                onChange={e => setFormData({...formData, strategyNotes: e.target.value})}
                placeholder="Content ideas, algorithms hooks observed, style details..."
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
          </div>

          <div className="flex justify-end pt-4 mt-6 border-t border-zinc-200 dark:border-zinc-800">
             <button 
                type="button"
                onClick={() => handleOpenStatus(false)}
                className="px-5 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mr-3 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-5 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center shadow-lg shadow-indigo-500/20"
              >
                <Save className="w-4 h-4 mr-2" />
                {channelToEdit ? 'Save Changes' : 'Add Channel'}
              </button>
          </div>
        </form>

      </div>
    </div>
  );
}
