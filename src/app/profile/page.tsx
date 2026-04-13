
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CalendarIcon, Edit, DollarSign, LogOut, Phone, Globe, UserCheck, BarChart3, Sparkles, ArrowRightLeft } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { UserProfile, AuthUser, Expense, RewardState } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useCurrency, CURRENCIES, CURRENCY_SYMBOLS } from '@/hooks/use-currency';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AccessibilitySettingsCard from '@/components/profile/accessibility-settings-card';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import DataManagementCard from '@/components/profile/data-management-card';
import NotificationPreferencesCard from '@/components/profile/notification-preferences-card';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useIsClient } from '@/hooks/use-is-client';


const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters.'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type PasswordFormValues = z.infer<typeof passwordFormSchema>;


function CurrencyConverterDialog({ 
    open, 
    onOpenChange,
    convert: convertCurrency,
}: { 
    open: boolean, 
    onOpenChange: (open: boolean) => void,
    convert: (amount: number, from: string, to: string) => number,
}) {
    
    const [amount1, setAmount1] = useState('1');
    const [currency1, setCurrency1] = useState('USD');
    const [amount2, setAmount2] = useState('');
    const [currency2, setCurrency2] = useState('INR');


    const formatAmount = (num: number): string => {
        if (isNaN(num) || num === null) return '';
        if (num > 0 && num < 0.01) {
            return num.toPrecision(2);
        }
        if (num === 0) return '0.00';
        return num.toFixed(2);
    };
    
    const calculateConversion = (amountStr: string, from: string, to: string, setOtherAmount: (val: string) => void) => {
        const numAmount = parseFloat(amountStr);
        if (!isNaN(numAmount)) {
            const converted = convertCurrency(numAmount, from, to);
            setOtherAmount(formatAmount(converted));
        } else {
            setOtherAmount('');
        }
    };

    useEffect(() => {
        if (open) {
           calculateConversion(amount1, currency1, currency2, setAmount2);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    useEffect(() => {
        calculateConversion(amount1, currency1, currency2, setAmount2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currency1, currency2]);


    const handleAmount1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newAmount = e.target.value;
        setAmount1(newAmount);
        calculateConversion(newAmount, currency1, currency2, setAmount2);
    };
    
    const handleCurrency1Change = (newCurrency: string) => {
        setCurrency1(newCurrency);
    };

    const handleAmount2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newAmount = e.target.value;
        setAmount2(newAmount);
        calculateConversion(newAmount, currency2, currency1, setAmount1);
    };

    const handleCurrency2Change = (newCurrency: string) => {
        setCurrency2(newCurrency);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Currency Converter</DialogTitle>
                    <DialogDescription>Quickly convert amounts between currencies.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="flex items-center gap-2">
                        <div className="flex-1 space-y-1">
                            <Select value={currency1} onValueChange={handleCurrency1Change}>
                                <SelectTrigger><SelectValue placeholder="From" /></SelectTrigger>
                                <SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                            </Select>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{CURRENCY_SYMBOLS[currency1]}</span>
                                <Input type="number" value={amount1} onChange={handleAmount1Change} className="pl-7 font-bold" aria-label='Amount in source currency'/>
                            </div>
                        </div>
                        <ArrowRightLeft className="w-5 h-5 text-muted-foreground shrink-0 mt-6" />
                        <div className="flex-1 space-y-1">
                            <Select value={currency2} onValueChange={handleCurrency2Change}>
                                <SelectTrigger><SelectValue placeholder="To" /></SelectTrigger>
                                <SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                            </Select>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{CURRENCY_SYMBOLS[currency2]}</span>
                                <Input type="number" value={amount2} onChange={handleAmount2Change} className="pl-7 font-bold" aria-label='Amount in target currency'/>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const isClient = useIsClient();
  const [profile, setProfile] = useLocalStorage<UserProfile>(`user-profile_${user?.username}`, { displayName: '', email: '' });
  const [users, setUsers] = useLocalStorage<{ [key: string]: AuthUser }>('users', {});
  const [expenses] = useLocalStorage<Expense[]>(`expenses_${user?.username}`, []);
  const [rewardState] = useLocalStorage<RewardState>(`rewardState_${user?.username}`, { points: 0, streak: 0, lastLogin: null });


  const [isEditing, setIsEditing] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isConverterDialogOpen, setIsConverterDialogOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState<Date | undefined>();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState('');
  const { toast } = useToast();
  const { currency, setCurrency, convert } = useCurrency();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (!user) {
        router.replace('/login');
    }
  }, [user, router]);


  useEffect(() => {
    if (isClient && profile) {
      setDisplayName(profile.displayName);
      setEmail(profile.email);
      setDob(profile.dob ? parseISO(profile.dob) : undefined);
      setPhoneNumber(profile.phoneNumber || '');
      setCountry(profile.country || '');
    }
  }, [profile, isClient]);
  
  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onPasswordSubmit = (values: PasswordFormValues) => {
    if (!user) return;
    
    const currentUser = users[user.username];

    if (!currentUser || currentUser.password !== values.currentPassword) {
      passwordForm.setError('currentPassword', {
        type: 'manual',
        message: 'Incorrect current password.',
      });
      return;
    }

    setUsers(prev => ({
      ...prev,
      [user.username]: { ...currentUser, password: values.newPassword },
    }));

    toast({
      title: 'Password Updated',
      description: 'Your password has been changed successfully.',
    });
    passwordForm.reset();
    setIsPasswordDialogOpen(false);
  };


  const handleSave = () => {
    const newProfile: UserProfile = { 
        ...profile,
        displayName, 
        email, 
        dob: dob?.toISOString(),
        phoneNumber,
        country,
    };
    setProfile(newProfile);
    setIsEditing(false);
    toast({
        title: 'Profile Updated',
        description: 'Your changes have been saved.',
    });
  };

  const handleCancel = () => {
    if(profile) {
      setDisplayName(profile.displayName);
      setEmail(profile.email);
      setDob(profile.dob ? parseISO(profile.dob) : undefined);
      setPhoneNumber(profile.phoneNumber || '');
      setCountry(profile.country || '');
    }
    setIsEditing(false);
  };
  
  const handleLogout = () => {
    logout();
    router.push('/login');
    toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
  }

  const handleAvatarClick = () => {
    if (isEditing) {
        fileInputRef.current?.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const newProfile: UserProfile = {
                ...profile,
                photoURL: reader.result as string,
            };
            setProfile(newProfile);
            toast({
                title: 'Avatar Updated',
                description: 'Your new profile picture has been set.',
            });
        };
        reader.readAsDataURL(file);
    }
  };


  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  if (!isClient || !user) {
    return null; 
  }

  const StatCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: React.ReactNode }) => (
    <div className="flex items-center gap-3 rounded-lg border bg-muted/50 p-3 text-sm">
      {icon}
      <div>
        <p className="font-semibold">{value}</p>
        <p className="text-muted-foreground">{label}</p>
      </div>
    </div>
  );

  return (
    <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <div className="flex flex-col gap-8">
        <div className="w-full flex justify-between items-start">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">Profile & Settings</h1>
                <p className="text-muted-foreground">Manage your account settings, preferences, and data.</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
            </Button>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle>User Information</CardTitle>
                        <CardDescription>
                            {isEditing ? 'Update your details below.' : `Viewing profile for ${user.username}.`}
                        </CardDescription>
                    </div>
                    {!isEditing && (
                        <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                    )}
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="relative group">
                            <Avatar className="h-24 w-24">
                                <AvatarImage data-ai-hint="person face" src={profile?.photoURL || `https://i.pravatar.cc/150?u=${email}`} alt={displayName || 'User'} />
                                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
                            </Avatar>
                            {isEditing && (
                                <div 
                                    className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    onClick={handleAvatarClick}
                                >
                                    <Edit className="h-6 w-6 text-white" />
                                </div>
                            )}
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileChange}
                                className="hidden" 
                                accept="image/png, image/jpeg, image/gif"
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 w-full">
                           <StatCard icon={<UserCheck />} label="Member Since" value={profile?.createdAt ? format(parseISO(profile.createdAt), 'MMM yyyy') : 'N/A'} />
                           <StatCard icon={<BarChart3 />} label="Expenses Logged" value={expenses.length} />
                           <StatCard icon={<Sparkles />} label="Reward Points" value={rewardState.points} />
                        </div>
                    </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    {isEditing ? (
                        <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                    ) : (
                        <p className="h-10 flex items-center">{displayName}</p>
                    )}
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    {isEditing ? (
                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    ) : (
                        <p className="h-10 flex items-center">{email}</p>
                    )}
                    </div>
                     <div className="space-y-2">
                        <Label>Date of Birth</Label>
                        {isEditing ? (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                    variant={'outline'}
                                    className={cn(
                                        'w-full justify-start text-left font-normal',
                                        !dob && 'text-muted-foreground'
                                    )}
                                    >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dob ? format(dob, 'PPP') : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                    mode="single"
                                    selected={dob}
                                    onSelect={(d) => setDob(d)}
                                    initialFocus
                                    captionLayout="dropdown-buttons"
                                    fromYear={1920}
                                    toYear={new Date().getFullYear()}
                                    />
                                </PopoverContent>
                            </Popover>
                        ) : (
                            <p className="h-10 flex items-center">{dob ? format(dob, 'PPP') : 'Not set'}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        {isEditing ? (
                            <Input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="e.g., +1 555-5555" />
                        ) : (
                            <p className="h-10 flex items-center">{phoneNumber || 'Not set'}</p>
                        )}
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        {isEditing ? (
                            <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g., USA" />
                        ) : (
                            <p className="h-10 flex items-center">{country || 'Not set'}</p>
                        )}
                    </div>
                </div>
                </CardContent>
                 <CardFooter className="flex justify-between">
                    <DialogTrigger asChild>
                        <Button variant="secondary">Change Password</Button>
                    </DialogTrigger>
                    {isEditing && (
                        <div className="flex gap-2">
                            <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </div>
                    )}
                </CardFooter>
            </Card>
            <DataManagementCard />
            </div>
            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>App Settings</CardTitle>
                        <CardDescription>Configure your app preferences.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="currency" className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4" />
                                Default Currency
                            </Label>
                            <div className="flex items-center gap-2">
                                <Select value={currency} onValueChange={setCurrency}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select currency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CURRENCIES.map(c => (
                                            <SelectItem key={c} value={c}>
                                                {c}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button variant="outline" size="icon" onClick={() => setIsConverterDialogOpen(true)}>
                                    <ArrowRightLeft className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <AccessibilitySettingsCard />
                <NotificationPreferencesCard />
            </div>
        </div>
        </div>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Change Your Password</DialogTitle>
                <DialogDescription>
                    Enter your current password and a new one.
                </DialogDescription>
            </DialogHeader>
            <Form {...passwordForm}>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4 py-4">
                    <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Current Password</FormLabel>
                        <FormControl>
                            <Input type="password" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                        control={passwordForm.control}
                        name="newPassword"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl>
                            <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={passwordForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Confirm New Password</FormLabel>
                            <FormControl>
                            <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    </div>
                    <CardFooter className="p-0 pt-4 flex justify-end">
                        <Button type="button" variant="ghost" onClick={() => setIsPasswordDialogOpen(false)}>Cancel</Button>
                        <Button type="submit">Save Changes</Button>
                    </CardFooter>
                </form>
            </Form>
        </DialogContent>
        <CurrencyConverterDialog open={isConverterDialogOpen} onOpenChange={setIsConverterDialogOpen} convert={convert} />
    </Dialog>
  );
}
