/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Bug, 
  User, 
  MessageCircle, 
  MapPin, 
  Briefcase, 
  Calendar, 
  Trash2, 
  RefreshCw, 
  ChevronLeft,
  CheckCircle2,
  X,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { UserProfile, Match, Gender, Sobriety, RelationshipGoal } from './types';
import { generateFakeUsers, generateMatchDetails } from './services/geminiService';

export default function App() {
  const [view, setView] = useState<'onboarding' | 'profile-setup' | 'browsing' | 'chat' | 'my-profile' | 'match-profile'>('onboarding');
  const [hasAgreedToGuidelines, setHasAgreedToGuidelines] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Initial form state
  const [formData, setFormData] = useState({
    name: '',
    age: 25,
    gender: 'Female' as Gender,
    genderPreference: ['Male'] as Gender[],
    agePreferenceMin: 23,
    agePreferenceMax: 27,
    interests: '',
    hobbies: '',
    location: '',
    employment: '',
    isSober: false,
    sobrietyPreference: 'Social' as Sobriety,
    relationshipGoal: 'Long-term' as RelationshipGoal,
  });

  const handleOnboardingNext = () => {
    if (hasAgreedToGuidelines) {
      setView('profile-setup');
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoadingMessage('Spinning our web of love...');

    const profile: UserProfile = {
      id: 'me',
      ...formData,
      // Enforce age preference rules: plus and minus two years if not strictly set
      agePreferenceMin: Math.max(18, formData.age - 2),
      agePreferenceMax: formData.age + 2,
      interests: formData.interests.split(',').map(i => i.trim()),
      hobbies: formData.hobbies.split(',').map(h => h.trim()),
    };

    setCurrentUser(profile);
    
    try {
      const fakeUsers = await generateFakeUsers(profile);
      const newMatches: Match[] = await Promise.all(fakeUsers.map(async (user) => {
        const details = await generateMatchDetails(profile, user);
        return {
          id: user.id,
          user,
          loveBugIntro: details.intro,
          dateIdea: details.dateIdea,
          isDeleted: false,
        };
      }));
      setMatches(newMatches);
      setView('browsing');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshMatches = async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setLoadingMessage('Hunting for fresh love bugs...');
    try {
      const fakeUsers = await generateFakeUsers(currentUser);
      const newMatches: Match[] = await Promise.all(fakeUsers.map(async (user) => {
        const details = await generateMatchDetails(currentUser, user);
        return {
          id: user.id,
          user,
          loveBugIntro: details.intro,
          dateIdea: details.dateIdea,
          isDeleted: false,
        };
      }));
      setMatches(prev => [...prev, ...newMatches]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const unmatch = (id: string) => {
    setMatches(prev => prev.filter(m => m.id !== id));
    if (selectedMatchId === id) {
      setSelectedMatchId(null);
      setView('browsing');
    }
  };

  const activeMatches = matches.filter(m => !m.isDeleted);
  const selectedMatch = matches.find(m => m.id === selectedMatchId);

  return (
    <div className="min-h-screen max-w-md mx-auto bg-love-pink-light shadow-2xl flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="p-4 flex items-center justify-between bg-white/50 backdrop-blur-md sticky top-0 z-10 border-b border-love-pink/20">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-love-red rounded-full flex items-center justify-center text-white shadow-lg">
            <Bug size={24} />
          </div>
          <h1 className="text-2xl font-black text-love-red-dark tracking-tighter">LoveBug</h1>
        </div>
        {currentUser && (
          <button 
            onClick={() => setView('my-profile')}
            className="w-10 h-10 rounded-full bg-white border-2 border-love-pink flex items-center justify-center text-love-red overflow-hidden"
          >
            <User size={20} />
          </button>
        )}
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-4 text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="text-love-red"
              >
                <RefreshCw size={48} />
              </motion.div>
              <p className="text-love-red-dark font-bold text-xl italic">"{loadingMessage}"</p>
            </motion.div>
          ) : view === 'onboarding' ? (
            <motion.div 
              key="onboarding"
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              className="space-y-8 py-10"
            >
              <div className="text-center space-y-4">
                <div className="inline-block p-4 bg-love-red/10 rounded-full text-love-red">
                  <Sparkles size={48} />
                </div>
                <h2 className="text-3xl font-bold text-love-red-dark">Welcome to LoveBug!</h2>
                <p className="text-gray-600">Don't let love fly away! We're here to help you find your perfect match and plan a date that's the bee's knees.</p>
              </div>

              <div className="glass-card p-6 space-y-4">
                <h3 className="flex items-center gap-2 font-bold text-love-red">
                  <ShieldCheck size={20} /> Community Guidelines
                </h3>
                <ul className="text-sm space-y-2 text-gray-600">
                  <li>• I am at least 18 years old.</li>
                  <li>• I will be respectful and kind to others.</li>
                  <li>• I will not share confidential information.</li>
                  <li>• I will keep the community safe and fun!</li>
                </ul>
                <label className="flex items-center gap-3 p-3 bg-love-pink-light rounded-xl cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={hasAgreedToGuidelines}
                    onChange={(e) => setHasAgreedToGuidelines(e.target.checked)}
                    className="w-5 h-5 accent-love-red"
                  />
                  <span className="text-sm font-medium">I agree to the guidelines</span>
                </label>
              </div>

              <button 
                onClick={handleOnboardingNext}
                disabled={!hasAgreedToGuidelines}
                className={`btn-primary w-full ${!hasAgreedToGuidelines ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Let's Get Buzzing! <ChevronLeft className="rotate-180" />
              </button>
            </motion.div>
          ) : view === 'profile-setup' ? (
            <motion.div 
              key="setup"
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-love-red-dark">Tell us about yourself!</h2>
              <form onSubmit={handleProfileSubmit} className="space-y-4 pb-10">
                <div>
                  <label className="label-text">First Name</label>
                  <input 
                    required
                    className="input-field" 
                    placeholder="Your name"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Age</label>
                    <input 
                      type="number" 
                      required
                      min="18"
                      className="input-field"
                      value={formData.age}
                      onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="label-text">Gender</label>
                    <select 
                      className="input-field"
                      value={formData.gender}
                      onChange={e => setFormData({...formData, gender: e.target.value as Gender})}
                    >
                      <option>Female</option>
                      <option>Male</option>
                      <option>Non-binary</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label-text">I'm looking for (Gender)</label>
                  <div className="flex flex-wrap gap-2">
                    {['Male', 'Female', 'Non-binary', 'Other'].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          const current = formData.genderPreference;
                          if (current.includes(g as Gender)) {
                            setFormData({...formData, genderPreference: current.filter(item => item !== g)});
                          } else {
                            setFormData({...formData, genderPreference: [...current, g as Gender]});
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition-colors ${
                          formData.genderPreference.includes(g as Gender) 
                          ? 'bg-love-red border-love-red text-white' 
                          : 'bg-white border-love-pink text-love-red'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-text">Location (City)</label>
                  <input 
                    required
                    className="input-field" 
                    placeholder="e.g. London, New York"
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                  />
                </div>

                <div>
                  <label className="label-text">Interests (comma separated)</label>
                  <input 
                    required
                    className="input-field" 
                    placeholder="Cooking, Hiking, Sci-Fi"
                    value={formData.interests}
                    onChange={e => setFormData({...formData, interests: e.target.value})}
                  />
                </div>

                <div>
                  <label className="label-text">Hobbies (comma separated)</label>
                  <input 
                    required
                    className="input-field" 
                    placeholder="Photography, Gardening"
                    value={formData.hobbies}
                    onChange={e => setFormData({...formData, hobbies: e.target.value})}
                  />
                </div>

                <div>
                  <label className="label-text">Employment</label>
                  <input 
                    required
                    className="input-field" 
                    placeholder="Software Engineer, Artist"
                    value={formData.employment}
                    onChange={e => setFormData({...formData, employment: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Sober?</label>
                    <select 
                      className="input-field"
                      value={formData.isSober ? 'Yes' : 'No'}
                      onChange={e => setFormData({...formData, isSober: e.target.value === 'Yes'})}
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Sobriety Pref</label>
                    <select 
                      className="input-field"
                      value={formData.sobrietyPreference}
                      onChange={e => setFormData({...formData, sobrietyPreference: e.target.value as Sobriety})}
                    >
                      <option>Sober</option>
                      <option>Social</option>
                      <option>Regular</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label-text">Relationship Goal</label>
                  <select 
                    className="input-field"
                    value={formData.relationshipGoal}
                    onChange={e => setFormData({...formData, relationshipGoal: e.target.value as RelationshipGoal})}
                  >
                    <option>Long-term</option>
                    <option>Short-term</option>
                    <option>Casual</option>
                    <option>Friendship</option>
                    <option>Not sure</option>
                  </select>
                </div>

                <button type="submit" className="btn-primary w-full mt-6">
                  Find My Matches! <Heart size={20} />
                </button>
              </form>
            </motion.div>
          ) : view === 'browsing' ? (
            <motion.div 
              key="browsing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-love-red-dark">Your Matches</h2>
                <button 
                  onClick={refreshMatches}
                  className="p-2 text-love-red hover:bg-love-pink/20 rounded-full transition-colors"
                  title="Refresh matches"
                >
                  <RefreshCw size={24} />
                </button>
              </div>

              {activeMatches.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                  <Bug size={64} className="mx-auto text-love-pink" />
                  <p className="text-gray-500 font-medium">No matches left in the garden! Try refreshing.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {activeMatches.map(match => (
                    <motion.div 
                      key={match.id}
                      layoutId={match.id}
                      onClick={() => {
                        setSelectedMatchId(match.id);
                        setView('chat');
                      }}
                      className="glass-card p-4 flex items-center gap-4 cursor-pointer hover:border-love-red transition-all group"
                    >
                      <div className="w-16 h-16 bg-love-pink rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-inner">
                        {match.user.name[0]}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-love-red-dark">{match.user.name}, {match.user.age}</h3>
                        <p className="text-sm text-gray-500 line-clamp-1">{match.user.bio}</p>
                        <div className="flex gap-1 mt-1">
                          {match.user.interests.slice(0, 2).map(i => (
                            <span key={i} className="text-[10px] bg-love-pink-light text-love-red px-2 py-0.5 rounded-full border border-love-pink/30">
                              {i}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMatchId(match.id);
                            setView('match-profile');
                          }}
                          className="p-2 text-love-pink hover:text-love-red transition-colors bg-love-pink-light rounded-full"
                          title="View Profile"
                        >
                          <User size={20} />
                        </button>
                        <div className="p-2 text-love-pink group-hover:text-love-red transition-colors">
                          <MessageCircle size={24} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : view === 'chat' && selectedMatch ? (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex flex-col h-full -mx-6 -mt-6"
            >
              <div className="p-4 bg-white border-b border-love-pink/20 flex items-center gap-3">
                <button onClick={() => setView('browsing')} className="p-2 hover:bg-love-pink-light rounded-full text-love-red">
                  <ChevronLeft size={24} />
                </button>
                <div 
                  onClick={() => setView('match-profile')}
                  className="flex items-center gap-3 flex-1 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="w-10 h-10 bg-love-pink rounded-full flex items-center justify-center text-white font-bold">
                    {selectedMatch.user.name[0]}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-love-red-dark">{selectedMatch.user.name}</h3>
                    <p className="text-xs text-green-500 font-bold">View Profile</p>
                  </div>
                </div>
                <button 
                  onClick={() => unmatch(selectedMatch.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Unmatch"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* LoveBug Intro */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-love-red rounded-full flex items-center justify-center text-white flex-shrink-0 shadow-md">
                    <Bug size={16} />
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-love-pink/30 shadow-sm max-w-[85%]">
                    <p className="text-xs font-bold text-love-red mb-1">LoveBug AI Assistant</p>
                    <p className="text-sm leading-relaxed">{selectedMatch.loveBugIntro}</p>
                  </div>
                </div>

                {/* Date Idea */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-love-red rounded-full flex items-center justify-center text-white flex-shrink-0 shadow-md">
                    <Sparkles size={16} />
                  </div>
                  <div className="bg-love-red/5 p-4 rounded-2xl rounded-tl-none border border-love-red/20 shadow-sm max-w-[85%]">
                    <p className="text-xs font-bold text-love-red mb-1">The Perfect Date Idea</p>
                    <div className="flex items-start gap-2 mb-2">
                      <Calendar size={14} className="mt-1 text-love-red" />
                      <p className="text-sm font-medium">{selectedMatch.dateIdea}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-gray-500">
                      <MapPin size={10} />
                      <span>Based on your location in {currentUser?.location}</span>
                    </div>
                  </div>
                </div>

                <div className="text-center py-4">
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Start your conversation below</p>
                </div>
              </div>

              <div className="p-4 bg-white border-t border-love-pink/20">
                <div className="flex gap-2">
                  <input 
                    className="flex-1 bg-love-pink-light border-none rounded-full px-4 py-2 text-sm focus:ring-2 ring-love-pink outline-none"
                    placeholder="Type a message..."
                  />
                  <button className="w-10 h-10 bg-love-red text-white rounded-full flex items-center justify-center shadow-md">
                    <MessageCircle size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : view === 'match-profile' && selectedMatch ? (
            <motion.div 
              key="match-profile"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={() => setView('chat')} className="p-2 hover:bg-love-pink-light rounded-full text-love-red">
                  <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold text-love-red-dark">{selectedMatch.user.name}'s Profile</h2>
              </div>

              <div className="glass-card overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-love-pink to-love-red flex items-center justify-center">
                  <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-xl flex items-center justify-center text-love-red text-4xl font-black">
                    {selectedMatch.user.name[0]}
                  </div>
                </div>
                <div className="p-6 pt-12 text-center space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-love-red-dark">{selectedMatch.user.name}, {selectedMatch.user.age}</h3>
                    <p className="text-gray-500 flex items-center justify-center gap-1">
                      <MapPin size={14} /> {selectedMatch.user.location}
                    </p>
                  </div>

                  <div className="p-4 bg-love-pink-light rounded-xl text-left">
                    <p className="text-sm italic text-gray-600">"{selectedMatch.user.bio}"</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="p-3 bg-love-pink-light rounded-xl">
                      <p className="text-[10px] font-bold text-love-red uppercase">Employment</p>
                      <p className="text-sm font-medium">{selectedMatch.user.employment}</p>
                    </div>
                    <div className="p-3 bg-love-pink-light rounded-xl">
                      <p className="text-[10px] font-bold text-love-red uppercase">Goal</p>
                      <p className="text-sm font-medium">{selectedMatch.user.relationshipGoal}</p>
                    </div>
                    <div className="p-3 bg-love-pink-light rounded-xl">
                      <p className="text-[10px] font-bold text-love-red uppercase">Gender</p>
                      <p className="text-sm font-medium">{selectedMatch.user.gender}</p>
                    </div>
                    <div className="p-3 bg-love-pink-light rounded-xl">
                      <p className="text-[10px] font-bold text-love-red uppercase">Sober</p>
                      <p className="text-sm font-medium">{selectedMatch.user.isSober ? 'Yes' : 'No'}</p>
                    </div>
                  </div>

                  <div className="text-left space-y-2">
                    <p className="text-xs font-bold text-love-red uppercase">Interests & Hobbies</p>
                    <div className="flex flex-wrap gap-2">
                      {[...selectedMatch.user.interests, ...selectedMatch.user.hobbies].map(tag => (
                        <span key={tag} className="px-3 py-1 bg-white border border-love-pink/30 rounded-full text-xs font-medium text-gray-600">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => setView('chat')}
                    className="btn-primary w-full"
                  >
                    Back to Chat
                  </button>
                </div>
              </div>
            </motion.div>
          ) : view === 'my-profile' && currentUser ? (
            <motion.div 
              key="my-profile"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={() => setView('browsing')} className="p-2 hover:bg-love-pink-light rounded-full text-love-red">
                  <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold text-love-red-dark">My Profile</h2>
              </div>

              <div className="glass-card overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-love-pink to-love-red flex items-center justify-center">
                  <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-xl flex items-center justify-center text-love-red text-4xl font-black">
                    {currentUser.name[0]}
                  </div>
                </div>
                <div className="p-6 pt-12 text-center space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-love-red-dark">{currentUser.name}, {currentUser.age}</h3>
                    <p className="text-gray-500 flex items-center justify-center gap-1">
                      <MapPin size={14} /> {currentUser.location}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="p-3 bg-love-pink-light rounded-xl">
                      <p className="text-[10px] font-bold text-love-red uppercase">Employment</p>
                      <p className="text-sm font-medium">{currentUser.employment}</p>
                    </div>
                    <div className="p-3 bg-love-pink-light rounded-xl">
                      <p className="text-[10px] font-bold text-love-red uppercase">Goal</p>
                      <p className="text-sm font-medium">{currentUser.relationshipGoal}</p>
                    </div>
                  </div>

                  <div className="text-left space-y-2">
                    <p className="text-xs font-bold text-love-red uppercase">Interests & Hobbies</p>
                    <div className="flex flex-wrap gap-2">
                      {[...currentUser.interests, ...currentUser.hobbies].map(tag => (
                        <span key={tag} className="px-3 py-1 bg-white border border-love-pink/30 rounded-full text-xs font-medium text-gray-600">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => setView('profile-setup')}
                    className="btn-secondary w-full"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      {currentUser && view !== 'onboarding' && view !== 'profile-setup' && (
        <nav className="bg-white border-t border-love-pink/20 p-2 flex justify-around items-center sticky bottom-0 z-10">
          <button 
            onClick={() => setView('browsing')}
            className={`p-3 rounded-xl transition-colors ${view === 'browsing' ? 'text-love-red bg-love-pink-light' : 'text-gray-400'}`}
          >
            <Heart size={24} />
          </button>
          <button 
            onClick={() => {
              if (activeMatches.length > 0) {
                setSelectedMatchId(activeMatches[0].id);
                setView('chat');
              } else {
                setView('browsing');
              }
            }}
            className={`p-3 rounded-xl transition-colors ${view === 'chat' ? 'text-love-red bg-love-pink-light' : 'text-gray-400'}`}
          >
            <MessageCircle size={24} />
          </button>
          <button 
            onClick={() => setView('my-profile')}
            className={`p-3 rounded-xl transition-colors ${view === 'my-profile' ? 'text-love-red bg-love-pink-light' : 'text-gray-400'}`}
          >
            <User size={24} />
          </button>
        </nav>
      )}
    </div>
  );
}
