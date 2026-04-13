
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Bell } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useAuth } from '@/hooks/use-auth';

export default function NotificationPreferencesCard() {
    const { user } = useAuth();
    const [subscriptionAlerts, setSubscriptionAlerts] = useLocalStorage(`notification-prefs_${user?.username}`, true);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage your app notifications.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between">
                    <Label htmlFor="sub-alerts" className='flex items-center gap-2'>
                        <Bell className="w-4 h-4" />
                        Subscription Reminders
                    </Label>
                    <Switch
                        id="sub-alerts"
                        checked={subscriptionAlerts}
                        onCheckedChange={setSubscriptionAlerts}
                    />
                </div>
            </CardContent>
        </Card>
    );
}

    