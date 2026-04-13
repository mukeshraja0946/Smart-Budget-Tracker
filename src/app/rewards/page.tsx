

'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Flame, BarChart3, PlusCircle, FileDown, BellRing, Sparkles, Trophy } from 'lucide-react';
import UnlockableFeatureCard from '@/components/rewards/unlockable-feature-card';
import type { UnlockableFeature, RewardState, UserProfile } from '@/lib/types';
import { motion } from 'framer-motion';
import TaskCard from '@/components/rewards/task-card';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import type { TaskId } from '@/lib/types';
import { useTaskState } from '@/hooks/use-task-state';
import { useIsClient } from '@/hooks/use-is-client';


const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
};

const Leaderboard = ({ pointUpdateCounter }: { pointUpdateCounter: number }) => {
    const { user: currentUser, users } = useAuth();
    
    const leaderboardData = useMemo(() => {
        const allUsersData = Object.keys(users).map(username => {
            const rewardState: RewardState = JSON.parse(localStorage.getItem(`rewardState_${username}`) || '{"points": 0}');
            const userProfile: UserProfile = JSON.parse(localStorage.getItem(`user-profile_${username}`) || '{}');
            return {
                name: username,
                points: rewardState.points || 0,
                photoURL: userProfile.photoURL,
                displayName: userProfile.displayName,
            };
        });

        const sortedUsers = allUsersData.sort((a,b) => b.points - a.points);
        
        const icons = ['🥇', '🥈', '🥉'];

        return sortedUsers.map((u, index) => ({
            ...u,
            icon: u.name === currentUser?.username ? '😊' : (index < 3 ? icons[index] : ''),
            isCurrentUser: u.name === currentUser?.username,
        }));
    // We add pointUpdateCounter to dependencies so it re-renders when points change.
    }, [users, currentUser, pointUpdateCounter]);


    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Trophy /> Leaderboard</CardTitle>
                <CardDescription>See how you stack up against the top savers.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {leaderboardData.slice(0, 5).map((user, index) => (
                        <div key={index} className={`flex items-center justify-between p-2 rounded-md ${user.isCurrentUser ? 'bg-primary/10' : ''}`}>
                            <div className="flex items-center gap-3">
                                <span className="text-lg w-6 text-center">{user.icon || `${index + 1}.`}</span>
                                <Avatar className="h-9 w-9">
                                    <AvatarImage data-ai-hint="person face" src={user.photoURL || `https://i.pravatar.cc/150?u=${user.name}`} alt={user.displayName} />
                                    <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{user.isCurrentUser ? 'You' : (user.displayName || user.name)}</span>
                            </div>
                            <span className="font-bold text-primary">{user.points} pts</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
};

export default function RewardsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const isClient = useIsClient();

  const [rewardState, setRewardState] = useLocalStorage<RewardState>(`rewardState_${user?.username}`, { points: 0, streak: 0, lastLogin: null });
  const [pointUpdateCounter, setPointUpdateCounter] = useState(0);
  const { taskState, claimTask } = useTaskState();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
    }
  }, [user, router]);
  
  const handleClaimPoints = useCallback((points: number, taskId: TaskId, taskName: string) => {
    if (!taskState[taskId] || taskState[taskId].isClaimed) return;

    claimTask(taskId);
    setRewardState(prev => {
        const newPoints = (prev?.points || 0) + points;
        toast({
            title: 'Points Claimed!',
            description: `You earned ${points} points for completing "${taskName}".`,
        });
        
        setPointUpdateCounter(c => c + 1);

        return {
            ...(prev || { points: 0, streak: 0, lastLogin: null }),
            points: newPoints,
        };
    });
  }, [setRewardState, toast, claimTask, taskState]);

  const points = rewardState?.points || 0;
  const streak = rewardState?.streak || 0;


  const unlockableFeatures: UnlockableFeature[] = [
    { id: 'exportReports', name: 'Export Reports', description: 'Export your monthly reports to PDF or Excel.', pointsRequired: 5, icon: FileDown },
    { id: 'advancedCharts', name: 'Advanced Charts', description: 'Visualize spending with detailed pie and bar charts.', pointsRequired: 20, icon: BarChart3 },
    { id: 'smartAlerts', name: 'Smart Alerts', description: 'Get notified when you are nearing budget limits.', pointsRequired: 20, icon: BellRing },
    { id: 'customCategories', name: 'Custom Categories', description: 'Create personalized spending categories.', pointsRequired: 30, icon: PlusCircle },
    { id: 'aiInsights', name: 'AI Insights', description: 'Unlock premium AI-powered spending predictions.', pointsRequired: 100, icon: Sparkles },
  ];

  const TASKS: Omit<import('@/lib/types').Task, 'isCompleted' | 'isClaimed' | 'progress'>[] = [
    { id: 'dailyLogin' as const, name: 'Daily Login', description: 'Log in every day to keep your streak.', points: 10, total: 1 },
    { id: 'addTenExpenses' as const, name: 'Expense Tracker', description: 'Add 10 expenses in a single day.', points: 25, total: 10 },
    { id: 'powerUser' as const, name: 'Power User', description: 'Add 15 expenses in a month.', points: 100, total: 15 },
    { id: 'frequentCategory' as const, name: 'Foodie', description: 'Log 5 expenses in the \'Food\' category in a month.', points: 50, total: 5 },
    { id: 'addThreeSubscriptions' as const, name: 'Subscription Manager', description: 'Add 3 subscriptions.', points: 30, total: 3 },
    { id: 'addFiveNotes' as const, name: 'Note Taker', description: 'Add 5 personal notes.', points: 20, total: 5 },
  ];
  
  if (!isClient || !user) {
    return null;
  }

  return (
    <div className="flex flex-col gap-8">
       <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">Your Rewards</h1>
        <p className="text-muted-foreground">Complete tasks to earn points, maintain your streak, and unlock new features!</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Your Status</CardTitle>
            <CardDescription>Here's your current progress. Keep it up!</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
            <div className="flex flex-col items-center gap-2 bg-muted p-4 rounded-lg">
                 <motion.div
                    key={`points-${points}`}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                >
                    <Sparkles className="h-12 w-12 text-yellow-500" />
                </motion.div>
                <p className="text-3xl font-bold">{points}</p>
                <p className="text-muted-foreground">Total Points</p>
            </div>
            <div className="flex flex-col items-center gap-2 bg-muted p-4 rounded-lg">
                <motion.div
                    key={`streak-${streak}`}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                >
                    <Flame className="h-12 w-12 text-orange-500" />
                </motion.div>
                <p className="text-3xl font-bold">{streak}</p>
                <p className="text-muted-foreground">Day Streak</p>
            </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Tasks to Earn Points</CardTitle>
                <CardDescription>Complete these tasks to earn more points.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
                {TASKS.map(task => (
                    <TaskCard key={task.id} task={task} onClaim={handleClaimPoints} />
                ))}
            </CardContent>
        </Card>
        <Leaderboard pointUpdateCounter={pointUpdateCounter} />
      </div>

       <Card>
        <CardHeader>
            <CardTitle>Unlockable Features</CardTitle>
            <CardDescription>Use your points to unlock powerful new features for your dashboard.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unlockableFeatures.map(feature => (
                <UnlockableFeatureCard 
                    key={feature.id}
                    feature={feature}
                    userPoints={points}
                    onUnlock={() => setPointUpdateCounter(c => c + 1)}
                />
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
