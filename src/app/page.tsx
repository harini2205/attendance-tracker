'use client'; // Make it a client component

import AttendanceCalculator from '@/components/attendance-calculator';
import { RecordsTable } from '@/components/records-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookCopy, LogIn, CircleUserRound } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useUser, useAuth, useCollection, useFirestore, useMemoFirebase } from '@/firebase'; // import hooks
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { collection, query, orderBy } from 'firebase/firestore';
import type { AttendanceRecord } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();

  // Memoize the query to prevent re-renders
  const recordsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, `users/${user.uid}/attendanceRecords`), orderBy('recordDate', 'desc'));
  }, [user, firestore]);

  const { data: records, isLoading: isRecordsLoading, error } = useCollection<AttendanceRecord>(recordsQuery);

  const handleSignIn = () => {
    initiateAnonymousSignIn(auth);
  };

  // Convert timestamp to Date for records
  const formattedRecords = records?.map((r) => ({
    ...r,
    recordDate: (r.recordDate as any).toDate(),
  }));

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-4xl p-4 md:p-8">
        <header className="flex justify-between items-center mb-10">
          <div className="text-left">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-primary font-headline">
              Attendify
            </h1>
            <p className="text-muted-foreground mt-3 text-lg">Your simple and smart attendance tracker.</p>
          </div>
          <div>
            {isUserLoading ? (
              <Skeleton className="h-10 w-24" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <CircleUserRound className="w-6 h-6" />
                <span className="text-sm text-muted-foreground">Signed in</span>
              </div>
            ) : (
              <Button onClick={handleSignIn}>
                <LogIn className="mr-2 h-4 w-4" /> Sign In Anonymously
              </Button>
            )}
          </div>
        </header>

        <div className="grid gap-12">
          <AttendanceCalculator />

          <Separator />

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl font-bold">
                <BookCopy className="w-6 h-6 text-primary" />
                Past Records
              </CardTitle>
              <CardDescription>Here are your previously saved attendance records.</CardDescription>
            </CardHeader>
            <CardContent>
              {!user ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Please sign in to view your records.</p>
                </div>
              ) : error ? (
                <div className="text-center py-8 text-destructive bg-destructive/10 rounded-md">
                  <p className="font-semibold">Could not load records.</p>
                  <p className="text-sm mt-1">{error.message}</p>
                </div>
              ) : isRecordsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <RecordsTable records={formattedRecords || []} />
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <footer className="text-center p-4 mt-8 text-muted-foreground text-sm">
        <p>Built with Next.js and Firebase.</p>
      </footer>
    </div>
  );
}
