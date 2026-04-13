

'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Gift } from 'lucide-react';
import { useTaskState } from '@/hooks/use-task-state';
import type { Task } from '@/lib/types';

type TaskCardProps = {
    task: Omit<Task, 'isCompleted' | 'isClaimed' | 'progress'>;
    onClaim: (points: number, taskName: string) => void;
};

export default function TaskCard({ task, onClaim }: TaskCardProps) {
    const { taskState, claimTask, updateTaskProgress } = useTaskState();
    
    const currentTaskState = taskState?.[task.id] || { progress: 0, isCompleted: false, isClaimed: false };
    
    // Special handling for daily login task
    useEffect(() => {
        if(task.id === 'dailyLogin' && !currentTaskState.isCompleted && !currentTaskState.isClaimed){
            updateTaskProgress('dailyLogin', 1);
        }
    }, [task.id, currentTaskState.isCompleted, currentTaskState.isClaimed, updateTaskProgress]);


    const handleClaim = () => {
        if (!currentTaskState.isCompleted || currentTaskState.isClaimed) return;
        claimTask(task.id);
        onClaim(task.points, task.name);
    };
    
    const progressPercentage = (currentTaskState.progress / task.total) * 100;

    return (
        <Card className={`transition-all ${currentTaskState.isClaimed ? 'bg-muted/50' : ''}`}>
            <CardHeader>
                <CardTitle className="text-base">{task.name}</CardTitle>
                <CardDescription>{task.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <div className="flex-grow">
                        <Progress value={progressPercentage} />
                        <p className="text-xs text-muted-foreground mt-1 text-right">{Math.min(currentTaskState.progress, task.total)} / {task.total}</p>
                    </div>
                    <div className="font-bold text-yellow-500">
                        +{task.points} pts
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button 
                    onClick={handleClaim}
                    disabled={!currentTaskState.isCompleted || currentTaskState.isClaimed}
                    className="w-full"
                    variant={currentTaskState.isClaimed ? 'secondary' : 'default'}
                >
                    {currentTaskState.isClaimed ? <CheckCircle /> : <Gift />}
                    {currentTaskState.isClaimed ? 'Claimed' : 'Claim Reward'}
                </Button>
            </CardFooter>
        </Card>
    );
}
