'use client';

import { useActionState, useEffect, useTransition, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { calculateAttendanceAction } from '@/app/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { CalculationState } from '@/lib/types';
import { Calculator, Save, PartyPopper, Frown, TrendingDown, Sparkles, TrendingUp, Beaker } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

const initialState: CalculationState = {
  data: null,
  errors: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-3 h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Calculating...
        </>
      ) : (
        <>
          <Calculator className="w-5 h-5" /> Get Guidance
        </>
      )}
    </Button>
  );
}

function BunkPrediction({ attended, total }: { attended: number; total: number }) {
  if (total === 0) return null;

  const predictions = [1, 2, 3].map(bunks => {
    const newTotal = total + bunks;
    const newPercentage = newTotal > 0 ? (attended / newTotal) * 100 : 0;
    const isSafe = newPercentage >= 75;
    return {
      bunks,
      newPercentage,
      isSafe,
    };
  });

  return (
    <div className="p-4 rounded-lg bg-secondary/50 dark:bg-black/20">
      <div className="flex items-start gap-3">
        <TrendingDown className="h-6 w-6 mt-1 flex-shrink-0 text-muted-foreground" />
        <div className="flex-grow">
          <h4 className="font-semibold text-foreground">Bunking Predictions</h4>
          <p className="text-xs text-muted-foreground">What happens if you skip future classes.</p>
          <div className="text-sm mt-3 space-y-2">
            {predictions.map(p => (
              <div key={p.bunks} className="flex justify-between items-center">
                <span className="text-muted-foreground">If you bunk {p.bunks} class{p.bunks > 1 ? 'es' : ''}:</span>
                <span className={cn('font-bold text-base', p.isSafe ? 'text-green-500' : 'text-red-500')}>
                  {p.newPercentage.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AttendanceIncreasePrediction({ attended, total }: { attended: number; total: number }) {
  if (total === 0) return null;

  const predictions = [1, 2, 3].map(attends => {
    const newAttended = attended + attends;
    const newTotal = total + attends;
    const newPercentage = newTotal > 0 ? (newAttended / newTotal) * 100 : 0;
    const isSafe = newPercentage >= 75;
    return {
      attends,
      newPercentage,
      isSafe,
    };
  });

  return (
    <div className="p-4 rounded-lg bg-secondary/50 dark:bg-black/20">
      <div className="flex items-start gap-3">
        <TrendingUp className="h-6 w-6 mt-1 flex-shrink-0 text-muted-foreground" />
        <div className="flex-grow">
          <h4 className="font-semibold text-foreground">Attendance Boost</h4>
          <p className="text-xs text-muted-foreground">How attending future classes improves your score.</p>
          <div className="text-sm mt-3 space-y-2">
            {predictions.map(p => (
              <div key={p.attends} className="flex justify-between items-center">
                <span className="text-muted-foreground">If you attend {p.attends} class{p.attends > 1 ? 'es' : ''}:</span>
                <span className={cn('font-bold text-base', p.isSafe ? 'text-green-500' : 'text-red-500')}>
                  {p.newPercentage.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomSimulation({ attended, total }: { attended: number; total: number }) {
  const [bunkCount, setBunkCount] = useState('');
  const [attendCount, setAttendCount] = useState('');
  const [bunkResult, setBunkResult] = useState<{ percentage: number; isSafe: boolean } | null>(null);
  const [attendResult, setAttendResult] = useState<{ percentage: number; isSafe: boolean } | null>(null);

  const handleSimulateBunk = () => {
    const bunks = parseInt(bunkCount, 10);
    if (!isNaN(bunks) && bunks >= 0) {
      const newTotal = total + bunks;
      const newPercentage = newTotal > 0 ? (attended / newTotal) * 100 : 0;
      setBunkResult({ percentage: newPercentage, isSafe: newPercentage >= 75 });
    } else {
      setBunkResult(null);
    }
  };

  const handleSimulateAttend = () => {
    const attends = parseInt(attendCount, 10);
    if (!isNaN(attends) && attends >= 0) {
      const newAttended = attended + attends;
      const newTotal = total + attends;
      const newPercentage = newTotal > 0 ? (newAttended / newTotal) * 100 : 0;
      setAttendResult({ percentage: newPercentage, isSafe: newPercentage >= 75 });
    } else {
      setAttendResult(null);
    }
  };

  return (
    <div className="p-4 rounded-lg bg-secondary/50 dark:bg-black/20 space-y-4">
      <div className="flex items-start gap-3">
        <Beaker className="h-6 w-6 mt-1 flex-shrink-0 text-muted-foreground" />
        <div className="flex-grow">
          <h4 className="font-semibold text-foreground">Custom Simulation</h4>
          <p className="text-xs text-muted-foreground">See the impact of custom scenarios.</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {/* Bunk Simulation */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <Input 
            type="number" 
            placeholder="Classes to bunk"
            value={bunkCount}
            onChange={(e) => setBunkCount(e.target.value)}
            className="bg-background/50"
            min="0"
          />
          <Button onClick={handleSimulateBunk} className="w-full sm:w-auto" variant="outline" size="sm">Simulate Bunk</Button>
        </div>
        {bunkResult && (
          <div className="text-sm text-center sm:text-left p-2 bg-black/10 rounded-md">
            <span>After bunking {bunkCount} class{parseInt(bunkCount, 10) !== 1 ? 'es' : ''}, your attendance will be </span>
            <span className={cn('font-bold', bunkResult.isSafe ? 'text-green-500' : 'text-red-500')}>
              {bunkResult.percentage.toFixed(2)}%
            </span>
          </div>
        )}

        {/* Attend Simulation */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <Input 
            type="number" 
            placeholder="Classes to attend"
            value={attendCount}
            onChange={(e) => setAttendCount(e.target.value)}
            className="bg-background/50"
            min="0"
          />
          <Button onClick={handleSimulateAttend} className="w-full sm:w-auto" variant="outline" size="sm">Simulate Attend</Button>
        </div>
        {attendResult && (
          <div className="text-sm text-center sm:text-left p-2 bg-black/10 rounded-md">
            <span>After attending {attendCount} class{parseInt(attendCount, 10) !== 1 ? 'es' : ''}, your attendance will be </span>
            <span className={cn('font-bold', attendResult.isSafe ? 'text-green-500' : 'text-red-500')}>
              {attendResult.percentage.toFixed(2)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}


export default function AttendanceCalculator() {
  const [state, formAction] = useActionState(calculateAttendanceAction, initialState);
  const { toast } = useToast();
  const [isSaving, startSaveTransition] = useTransition();
  const { user } = useUser();
  const firestore = useFirestore();

  const handleSave = () => {
    if (state.data && user && firestore) {
      startSaveTransition(() => {
          const recordsRef = collection(firestore, `users/${user.uid}/attendanceRecords`);
          const newRecordRef = doc(recordsRef);

          const newRecord = {
            ...state.data,
            id: newRecordRef.id,
            recordDate: serverTimestamp(),
          };

          setDocumentNonBlocking(newRecordRef, newRecord, {});

          toast({
            title: 'Success!',
            description: 'Your attendance record has been saved.',
          });
      });
    }
  };

  useEffect(() => {
    if (state.errors?._form) {
      toast({
        variant: 'destructive',
        title: 'Calculation Error',
        description: state.errors._form[0],
      });
    }
  }, [state.errors, toast]);

  return (
    <Card className="shadow-lg backdrop-blur-sm bg-white/30 dark:bg-black/30">
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Attendance Calculator</CardTitle>
          <CardDescription>
            Enter your class details below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="totalClasses">Total Classes</Label>
            <Input id="totalClasses" name="totalClasses" type="number" placeholder="e.g., 50" required min="1" className="bg-background/50" />
            {state.errors?.totalClasses && (
              <p className="text-sm text-destructive">{state.errors.totalClasses[0]}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="attendedClasses">Attended Classes</Label>
            <Input
              id="attendedClasses"
              name="attendedClasses"
              type="number"
              placeholder="e.g., 45"
              required
              min="0"
              className="bg-background/50"
            />
            {state.errors?.attendedClasses && (
              <p className="text-sm text-destructive">{state.errors.attendedClasses[0]}</p>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>

      {state.data && (
        <div className="p-6 pt-0 animate-in fade-in-50 duration-500 space-y-6">
            <Card className="bg-secondary/50 dark:bg-black/20 overflow-hidden">
                <CardHeader className="bg-black/5">
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Quick Insights
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-6">
                    <p className="text-center text-base font-medium text-foreground/90">{state.data.guidanceMessage}</p>

                    <div className="space-y-2">
                        <div className="flex justify-between items-baseline">
                            <span className="text-sm font-medium text-muted-foreground">Attendance Progress</span>
                            <span className={cn(
                                "text-2xl font-bold",
                                state.data.status === 'Safe' ? 'text-green-400' : 'text-red-400'
                            )}>
                                {state.data.percentage.toFixed(2)}%
                            </span>
                        </div>
                        <Progress value={state.data.percentage} className="h-3" />
                         <div className="relative h-1 text-xs text-muted-foreground mt-1">
                             <div className="absolute w-px h-2 bg-muted-foreground/50 -top-4" style={{ left: '75%' }}></div>
                             <div className="absolute" style={{ left: '75%', transform: 'translateX(-50%)' }}>
                               <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-background px-1 rounded text-muted-foreground">75%</span>
                             </div>
                           </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
                        <div className={cn("p-3 rounded-lg", state.data.status === 'Safe' ? 'bg-green-500/10' : 'bg-red-500/10')}>
                            <p className="text-xs text-muted-foreground mb-1">Your Status</p>
                            <p className={cn("text-lg font-bold flex items-center justify-center gap-2", state.data.status === 'Safe' ? 'text-green-500' : 'text-red-500')}>
                                {state.data.status === 'Safe' ? <PartyPopper size={18}/> : <Frown size={18} />}
                                {state.data.status}
                            </p>
                        </div>
                    
                        <div className={cn("p-3 rounded-lg", state.data.status === 'Safe' ? 'bg-blue-500/10' : 'bg-orange-500/10')}>
                            {state.data.status === 'Safe' && state.data.classesToMiss !== undefined ? (
                            <>
                                <p className="text-xs text-muted-foreground mb-1">Bunking Cushion</p>
                                <p className="text-lg font-bold text-blue-400">{state.data.classesToMiss} Classes</p>
                            </>
                            ) : (
                              state.data.classesToAttend !== undefined &&
                            <>
                                <p className="text-xs text-muted-foreground mb-1">Recovery Goal</p>
                                <p className="text-lg font-bold text-orange-400">Attend {state.data.classesToAttend} Classes</p>
                            </>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

          <BunkPrediction attended={state.data.attendedClasses} total={state.data.totalClasses} />

          <AttendanceIncreasePrediction attended={state.data.attendedClasses} total={state.data.totalClasses} />
          
          <CustomSimulation attended={state.data.attendedClasses} total={state.data.totalClasses} />

          <Button
            onClick={handleSave}
            disabled={isSaving || !user}
            className="w-full"
            variant="secondary"
            size="lg"
          >
            {isSaving ? 'Saving...' : <><Save className="w-5 h-5"/> Save Record</>}
          </Button>
          {!user && <p className="text-xs text-center text-muted-foreground mt-2">Please sign in to save records.</p>}
        </div>
      )}
    </Card>
  );
}
