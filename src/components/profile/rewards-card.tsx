

'use client';

import { Flame } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion } from 'framer-motion';
import { useLocalStorage } from '@/hooks/use-local-storage';

type Badge = {
  name: string;
  icon: string;
  minStreak: number;
  description: string;
};

const BADGES: Badge[] = [
  { name: 'Newbie', icon: '🥉', minStreak: 1, description: 'Welcome! You\'ve started your journey.' },
  { name: 'Warm Up', icon: '🔥', minStreak: 3, description: '3-day streak! You\'re getting warmed up.' },
  { name: 'On Fire', icon: '☄️', minStreak: 7, description: 'A full week! You are on fire.' },
  { name: 'Hot Streak', icon: '☀️', minStreak: 14, description: '14 days of consistency. That\'s a hot streak!' },
  { name: 'Legend', icon: '🏆', minStreak: 30, description: '30 days! You are a financial legend.' },
];

export default function RewardsCard() {
  const [rewardState] = useLocalStorage('rewardState');
  const { streak } = rewardState;
  
  const earnedBadges = BADGES.filter(badge => streak >= badge.minStreak);
  const nextBadge = BADGES.find(badge => streak < badge.minStreak);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Achievements</CardTitle>
        <CardDescription>Stay consistent to unlock new badges and rewards.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center flex-col gap-2 bg-muted p-4 rounded-lg">
          <motion.div
            key={streak}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <Flame className="h-16 w-16 text-orange-500" />
          </motion.div>
          <p className="text-4xl font-bold">{streak}</p>
          <p className="text-muted-foreground">Day Streak</p>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Your Badges</h4>
          {earnedBadges.length > 0 ? (
            <TooltipProvider>
              <div className="flex flex-wrap gap-4">
                {earnedBadges.map((badge, index) => (
                  <Tooltip key={badge.name}>
                    <TooltipTrigger>
                       <motion.div
                         initial={{ opacity: 0, y: 20 }}
                         animate={{ opacity: 1, y: 0 }}
                         transition={{ delay: 0.1 * (index + 1) }}
                         className="flex items-center justify-center text-4xl bg-muted rounded-full h-16 w-16 border-2 border-dashed border-primary/50"
                       >
                         {badge.icon}
                       </motion.div>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className='font-bold'>{badge.name}</p>
                        <p>{badge.description}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </TooltipProvider>
          ) : (
            <p className="text-sm text-muted-foreground">Log in tomorrow to start your first streak!</p>
          )}
        </div>
         {nextBadge && (
            <div className="text-sm text-center text-muted-foreground">
                <p>Keep it up! Your next badge <span className='font-bold'>{`(${nextBadge.icon} ${nextBadge.name})`}</span> unlocks in {nextBadge.minStreak - streak} more day(s).</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
