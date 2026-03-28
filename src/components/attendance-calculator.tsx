'use client';

import { useActionState, useEffect, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { calculateAttendanceAction } from '@/app/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import type { CalculationState } from '@/lib/types';
import { Calculator, Save, AlertTriangle, CheckCircle2, BotMessageSquare } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase'; // Import hooks
import { collection, doc, serverTimestamp } from 'firebase/firestore'; // Import firestore functions
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const initialState: CalculationState = {
  data: null,
  errors: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
          <Calculator /> Get Guidance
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
      startSaveTransition(async () => {
        try {
          const recordsRef = collection(firestore, `users/${user.uid}/attendanceRecords`);
          const newRecordRef = doc(recordsRef); // Create a new doc with a random ID

          const newRecord = {
            ...state.data,
            id: newRecordRef.id,
            recordDate: serverTimestamp(),
          };

          setDocumentNonBlocking(newRecordRef, newRecord, {});

          toast({
            title: 'Success',
            description: 'Record saved successfully!',
          });
        } catch (error) {
          console.error('Failed to save record', error);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save record.',
          });
        }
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
    <Card className="shadow-md">
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Attendance Calculator</CardTitle>
          <CardDescription>
            Enter your class details to get your attendance status and personalized AI guidance.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="totalClasses">Total Classes</Label>
            <Input id="totalClasses" name="totalClasses" type="number" placeholder="e.g., 50" required min="1" />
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
        <div className="p-6 pt-0 animate-in fade-in-50 duration-500">
          <Alert
            className={
              state.data.status === 'Safe'
                ? 'border-green-500/50 text-green-700 dark:text-green-400'
                : 'border-amber-500/50 text-amber-700 dark:text-amber-400'
            }
          >
            {state.data.status === 'Safe' ? (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            )}
            <AlertTitle className="flex items-center justify-between">
              <span className="font-bold text-lg">{state.data.percentage.toFixed(2)}% Attendance</span>
              <Badge
                variant={state.data.status === 'Safe' ? 'default' : 'destructive'}
                className={
                  state.data.status === 'Safe'
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-amber-500 hover:bg-amber-600'
                }
              >
                {state.data.status}
              </Badge>
            </AlertTitle>
            <AlertDescription className="mt-4 flex items-start gap-3">
              <BotMessageSquare className="h-5 w-5 mt-1 flex-shrink-0" />
              <span className="flex-grow">{state.data.guidanceMessage}</span>
            </AlertDescription>
          </Alert>
          <Button
            onClick={handleSave}
            disabled={isSaving || !user}
            className="w-full mt-4 bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            {isSaving ? 'Saving...' : <><Save /> Save Record</>}
          </Button>
          {!user && <p className="text-xs text-center text-muted-foreground mt-2">Please sign in to save records.</p>}
        </div>
      )}
    </Card>
  );
}
