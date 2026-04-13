
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAccessibility, COLOR_THEMES } from '@/hooks/use-accessibility';
import { Eye, Palette, SunMoon } from 'lucide-react';
import { ThemeToggle } from '../theme-toggle';

export default function AccessibilitySettingsCard() {
    const { usePatterns, setUsePatterns, colorTheme, setColorTheme } = useAccessibility();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Accessibility</CardTitle>
                <CardDescription>Customize the app's appearance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="flex items-center justify-between">
                    <Label htmlFor="color-theme" className='flex items-center gap-2'>
                        <SunMoon className="w-4 h-4" />
                        Appearance
                    </Label>
                    <ThemeToggle />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="color-theme" className='flex items-center gap-2'>
                        <Palette className="w-4 h-4" />
                        Color Theme
                    </Label>
                    <Select value={colorTheme} onValueChange={(value) => setColorTheme(value as keyof typeof COLOR_THEMES)}>
                        <SelectTrigger id="color-theme">
                            <SelectValue placeholder="Select a theme" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(COLOR_THEMES).map(([themeId, { name }]) => (
                                <SelectItem key={themeId} value={themeId}>{name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center justify-between">
                     <Label htmlFor="chart-patterns" className='flex items-center gap-2'>
                        <Eye className="w-4 h-4" />
                        Use Chart Patterns
                    </Label>
                    <Switch
                        id="chart-patterns"
                        checked={usePatterns}
                        onCheckedChange={setUsePatterns}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
