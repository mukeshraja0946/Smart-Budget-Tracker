
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { UnlockableFeature } from '@/lib/types';
import { Lock, Unlock, CheckCircle } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

type UnlockableFeatureCardProps = {
    feature: UnlockableFeature;
    userPoints: number;
    onUnlock: () => void;
};

export default function UnlockableFeatureCard({ feature, userPoints, onUnlock }: UnlockableFeatureCardProps) {
    const { user } = useAuth();
    const [unlockedFeatures, setUnlockedFeatures] = useLocalStorage<string[]>(`unlockedFeatures_${user?.username}`, []);
    const [rewardState, setRewardState] = useLocalStorage(`rewardState_${user?.username}`);
    const { toast } = useToast();

    const isUnlocked = (unlockedFeatures || []).includes(feature.id);
    const canUnlock = userPoints >= feature.pointsRequired;
    const progress = isUnlocked ? 100 : Math.min((userPoints / feature.pointsRequired) * 100, 100);

    const handleUnlock = () => {
        if (!canUnlock) {
            toast({ variant: 'destructive', title: 'Not enough points!' });
            return;
        }

        // Deduct points and unlock feature
        setRewardState(prev => ({ ...prev, points: (prev?.points || 0) - feature.pointsRequired }));
        setUnlockedFeatures(prev => [...(prev || []), feature.id]);

        toast({ title: 'Feature Unlocked!', description: `You can now use "${feature.name}".` });
        onUnlock();
    };


    return (
        <Card className={`flex flex-col ${isUnlocked ? 'bg-green-50 dark:bg-green-900/20' : 'bg-card'}`}>
            <CardHeader>
                <div className="flex items-center gap-4">
                    <feature.icon className={`h-8 w-8 ${isUnlocked ? 'text-green-600' : 'text-primary'}`} />
                    <div>
                        <CardTitle>{feature.name}</CardTitle>
                        <CardDescription>{feature.description}</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div className="text-sm text-muted-foreground">
                     <p><span className="font-bold">{feature.pointsRequired}</span> Points Required</p>
                </div>
                 {!isUnlocked && (
                    <div>
                        <Progress value={progress} />
                        <p className="text-xs text-right mt-1 text-muted-foreground">{Math.round(progress)}%</p>
                    </div>
                 )}
            </CardContent>
            <CardFooter>
                {isUnlocked ? (
                    <Button disabled variant="ghost" className="w-full text-green-600">
                        <CheckCircle className="mr-2" />
                        Unlocked
                    </Button>
                ) : (
                    <Button onClick={handleUnlock} disabled={!canUnlock} className="w-full">
                        {canUnlock ? <Unlock className="mr-2"/> : <Lock className="mr-2" />}
                        {canUnlock ? 'Unlock Now' : 'Not Enough Points'}
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
