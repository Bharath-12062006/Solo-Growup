import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { CheckCircle2, ShieldAlert, Timer } from 'lucide-react';
import { differenceInSeconds, addHours } from 'date-fns';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [quests, setQuests] = useState([]);
  const [questsCreatedAt, setQuestsCreatedAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [penaltyQuest, setPenaltyQuest] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    fetchQuests();
  }, []);

  useEffect(() => {
    if (!questsCreatedAt) return;

    const interval = setInterval(() => {
      const deadline = addHours(new Date(questsCreatedAt), 24);
      const diff = differenceInSeconds(deadline, new Date());
      
      if (diff <= 0) {
        setTimeLeft('00:00:00');
        clearInterval(interval);
      } else {
        const h = Math.floor(diff / 3600).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
        const s = (diff % 60).toString().padStart(2, '0');
        setTimeLeft(`${h}:${m}:${s}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [questsCreatedAt, quests]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const { data } = await axios.get('http://localhost:5000/user/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(data);
    } catch (err) {
      localStorage.removeItem('token');
      navigate('/login');
    }
  };

  const fetchQuests = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('http://localhost:5000/user/quests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // It might return { penalty: true, penaltyQuest: ... } correctly
      if (data.penalty) {
        setPenaltyQuest(data.penaltyQuest);
      } else {
        setQuests(data.currentQuests || []);
        setQuestsCreatedAt(data.questsCreatedAt);
        setPenaltyQuest(null);
      }
    } catch (err) {
      if (err.response?.data?.penalty) {
        setPenaltyQuest(err.response.data.penaltyQuest);
      }
      console.error(err);
    }
  };

  const handleCompleteQuest = async (quest, index) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:5000/user/gain-xp', 
        { xp: quest.xp, stat: quest.stat, questId: quest.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(data);
      
      const newQuests = [...quests];
      newQuests[index].completed = true;
      setQuests(newQuests);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefreshQuests = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:5000/user/quests/refresh', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuests(data.currentQuests);
      setQuestsCreatedAt(data.questsCreatedAt);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePenaltyTrigger = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:5000/user/quests/trigger-penalty', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(data.user);
      setPenaltyQuest(data.penaltyQuest);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompletePenalty = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:5000/user/quests/complete-penalty', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(data);
      setPenaltyQuest(null);
      fetchQuests();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center font-orbitron text-neonBlue animate-pulse">Initializing System...</div>;

  const statsData = [
    { subject: 'Strength', A: user.stats.STR, fullMark: Math.max(user.level * 2, 5) },
    { subject: 'Intelligence', A: user.stats.INT, fullMark: Math.max(user.level * 2, 5) },
    { subject: 'Communication', A: user.stats.COM, fullMark: Math.max(user.level * 2, 5) },
    { subject: 'Discipline', A: user.stats.DIS, fullMark: Math.max(user.level * 2, 5) },
  ];

  const xpPercentage = (user.xp / (user.level * 100)) * 100;
  const allCompleted = quests.every(q => q.completed);

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 relative">
      <AnimatePresence>
        {penaltyQuest && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/80 backdrop-blur-md p-4"
          >
            <div className="bg-[#050000] border-2 border-red-600 rounded-lg p-8 max-w-lg w-full text-center shadow-[0_0_100px_rgba(220,38,38,0.6)] relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.1),transparent_70%)] animate-pulse"></div>
              
              <ShieldAlert className="w-20 h-20 text-red-600 mx-auto mb-4 animate-[ping_2s_ease-in-out_infinite]" />
              <h2 className="font-orbitron font-bold text-3xl text-red-500 mb-2 tracking-[0.3em] text-shadow-neon z-10 relative">
                PENALTY ZONE
              </h2>
              <p className="text-gray-300 font-mono text-sm mb-6 z-10 relative italic">
                You failed to complete the Daily Quests in time. The System has administered a deadly penalty.
              </p>
              
              <div className="bg-red-950/40 p-6 rounded-md mb-8 font-mono border border-red-500/40 text-left space-y-4 relative z-10 shadow-inner">
                <div className="border-b border-red-900/50 pb-2">
                  <span className="text-red-500 font-bold block mb-1">EMERGENCY QUEST:</span>
                  <span className="text-white text-lg font-orbitron">{penaltyQuest.title}</span>
                </div>
                <p className="text-red-300 text-sm">Goal: {penaltyQuest.description}</p>
                <div className="flex justify-between items-center text-xs mt-4 pt-4 border-t border-red-900/50">
                  <span className="text-red-400">Reward: +{penaltyQuest.xp} XP</span>
                  <span className="text-orange-400">Stat: {penaltyQuest.stat}</span>
                </div>
              </div>

              <button 
                onClick={handleCompletePenalty}
                className="relative z-10 px-8 py-4 bg-red-600/10 border border-red-500 hover:bg-red-600 hover:text-white text-red-500 transition-all duration-300 font-orbitron font-bold tracking-widest text-sm w-full shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_40px_rgba(220,38,38,0.8)]"
              >
                [ SURVIVED AND COMPLETED ]
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Bar */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 flex flex-col md:flex-row justify-between items-center gap-4 border-t-2 border-t-neonBlue"
      >
        <div>
          <h1 className="font-orbitron text-2xl tracking-widest text-shadow-neonBlue">PLAYER: {user.name.toUpperCase()}</h1>
          <p className="text-gray-400 font-mono text-sm mt-1">CLASS: SHADOW MONARCH (In Training)</p>
        </div>
        <button onClick={handleLogout} className="text-sm font-orbitron text-gray-500 hover:text-white transition-colors">
          [ LOGOUT ]
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Status Window (Left Column) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1 space-y-8"
        >
          {/* Level & XP Box */}
          <div className="glass-panel p-6 border-l-2 border-l-neonPurple relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-neonPurple/5 rounded-full blur-2xl group-hover:bg-neonPurple/10 transition-colors"></div>
            
            <h2 className="font-orbitron tracking-widest text-gray-400 text-sm mb-4">STATUS</h2>
            
            <div className="flex items-end gap-3 mb-6">
              <span className="text-6xl font-bold font-orbitron text-white text-shadow-neonPurple">
                {user.level}
              </span>
              <span className="text-neonPurple font-bold tracking-widest pb-1">LEVEL</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-gray-400">
                <span>XP PROGRESS</span>
                <span>{user.xp} / {user.level * 100}</span>
              </div>
              <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${xpPercentage}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-neonBlue to-neonPurple shadow-neon"
                />
              </div>
            </div>
          </div>

          {/* Stats Radar */}
          <div className="glass-panel p-6 h-80 border-b-2 border-b-neonBlue">
            <h2 className="font-orbitron tracking-widest text-gray-400 text-sm mb-4">ATTRIBUTES</h2>
            <ResponsiveContainer width="100%" height="80%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={statsData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#00f3ff', fontSize: 10, fontFamily: 'Orbitron' }} />
                <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                <Radar name="Player" dataKey="A" stroke="#00f3ff" fill="#b026ff" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Quests Window (Right Column) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-panel p-6 relative flex flex-col h-full border border-neonBlue/30 hover:shadow-[0_0_30px_rgba(0,243,255,0.15)] transition-shadow duration-500"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neonBlue via-blue-400 to-indigo-500 shadow-[0_0_10px_#00f3ff]"></div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-neonBlue w-6 h-6 animate-pulse shadow-neon" />
              <h2 className="font-orbitron tracking-widest text-xl text-neonBlue text-shadow-neon">DAILY QUESTS</h2>
            </div>
            
            {/* Countdown Timer */}
            {!allCompleted && timeLeft && (
              <div className="flex items-center gap-2 bg-blue-950/40 border border-neonBlue/30 px-4 py-2 rounded-sm shadow-[0_0_15px_rgba(0,243,255,0.2)]">
                <Timer className="text-neonBlue w-4 h-4 animate-pulse" />
                <span className="font-orbitron text-neonBlue tracking-wider text-sm text-shadow-neon">{timeLeft}</span>
              </div>
            )}
            {allCompleted && (
              <div className="flex items-center gap-2 bg-green-950/40 border border-green-500/30 px-4 py-2 rounded-sm text-green-400 font-orbitron text-sm">
                SYSTEM REQUIREMENTS MET
              </div>
            )}
          </div>

          <p className="text-sm font-mono text-gray-400 mb-6 italic border-l-2 border-neonBlue/50 pl-3">
            "The System demands growth. Failure to complete daily tasks will result in a penalty zone."
          </p>

          <div className="space-y-4 flex-1">
            {quests.map((quest, i) => (
              <motion.div 
                key={quest.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + (i * 0.1) }}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-sm border transition-all duration-300 ${
                  quest.completed 
                    ? 'bg-green-900/10 border-green-500/20 opacity-50' 
                    : 'bg-black/40 border-white/10 hover:border-neonBlue/50'
                }`}
              >
                <div className="mb-4 sm:mb-0">
                  <h3 className={`font-medium ${quest.completed ? 'line-through text-gray-500' : 'text-white'}`}>
                    {quest.title}
                  </h3>
                  <div className="flex gap-4 mt-2 font-mono text-xs">
                    <span className="text-neonBlue">+{quest.xp} XP</span>
                    <span className="text-neonPurple">+1 {quest.stat}</span>
                  </div>
                </div>

                {quest.completed ? (
                  <div className="flex items-center gap-2 text-green-500 font-orbitron text-sm px-4">
                    <CheckCircle2 className="w-4 h-4" />
                    COMPLETED
                  </div>
                ) : (
                  <button 
                    onClick={() => handleCompleteQuest(quest, i)}
                    className="px-6 py-2 bg-white/5 border border-white/10 hover:bg-neonBlue/20 hover:border-neonBlue hover:text-white hover:shadow-neon text-gray-300 font-orbitron text-sm tracking-widest transition-all duration-300 rounded-sm"
                  >
                    COMPLETE
                  </button>
                )}
              </motion.div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap justify-end gap-4">
            <button 
              onClick={handlePenaltyTrigger}
              className="px-4 py-4 bg-red-900/10 border border-red-800 text-red-500 hover:bg-red-800 hover:text-white font-mono text-xs transition-all duration-300 rounded-sm opacity-50 hover:opacity-100"
              title="For testing purposes only"
            >
              [TEST TRIGGER PENALTY]
            </button>
            <button 
              onClick={handleRefreshQuests}
              disabled={!allCompleted}
              className={`px-8 py-4 font-orbitron tracking-[0.2em] transition-all duration-300 rounded-sm w-full md:w-auto text-center ${
                allCompleted
                  ? 'bg-neonBlue/10 border border-neonBlue text-neonBlue hover:bg-neonBlue hover:text-black hover:shadow-neon cursor-pointer'
                  : 'bg-gray-800/50 border border-gray-600 text-gray-500 cursor-not-allowed opacity-50'
              }`}
            >
              NEXT TASKS 
            </button>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
