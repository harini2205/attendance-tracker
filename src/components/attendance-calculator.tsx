'use client';

import { useActionState, useEffect, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { calculateAttendanceAction } from '@/app/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { CalculationState } from '@/lib/types';
import { Calculator, Save, BotMessageSquare, PartyPopper, Frown } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';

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
        <div className="p-6 pt-0 animate-in fade-in-50 duration-500 space-y-4">
          <div className={cn("p-6 rounded-lg text-center transition-all duration-300", 
            state.data.status === 'Safe' 
            ? 'bg-green-500/10 text-green-500' 
            : 'bg-red-500/10 text-red-500')}>
            {state.data.status === 'Safe' 
                ? <PartyPopper className="w-12 h-12 mx-auto mb-2" />
                : <Frown className="w-12 h-12 mx-auto mb-2" />
            }
            <div className="text-5xl font-extrabold text-foreground">{state.data.percentage.toFixed(2)}%</div>
            <div className="text-lg font-semibold mt-1">{state.data.status}</div>
          </div>
          
          <div className="p-4 rounded-lg bg-primary/10">
              <div className="flex items-start gap-3">
                <BotMessageSquare className="h-6 w-6 mt-1 flex-shrink-0 text-primary" />
                <div className="flex-grow">
                    <h4 className="font-semibold text-primary">AI Guidance</h4>
                    <p className="text-sm text-muted-foreground mt-1">{state.data.guidanceMessage}</p>
                </div>
              </div>
          </div>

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
