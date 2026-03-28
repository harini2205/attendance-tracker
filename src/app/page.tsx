'use client';

import AttendanceCalculator from '@/components/attendance-calculator';
import { RecordsTable } from '@/components/records-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookCopy, LogIn, CircleUserRound, TrendingUp } from 'lucide-react';
import { useUser, useAuth, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { collection, query, orderBy } from 'firebase/firestore';
import type { AttendanceRecord } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();

  const recordsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, `users/${user.uid}/attendanceRecords`), orderBy('recordDate', 'desc'));
  }, [user, firestore]);

  const { data: records, isLoading: isRecordsLoading, error } = useCollection<AttendanceRecord>(recordsQuery);

  const handleSignIn = () => {
    if (auth) {
      initiateAnonymousSignIn(auth);
    }
  };

  const formattedRecords = records
    ?.filter((r) => r.recordDate) // Filter out records where the server timestamp isn't set yet.
    .map((r) => ({
      ...r,
      // The recordDate is a Firestore Timestamp object; convert it to a JS Date.
      recordDate: (r.recordDate as any).toDate(),
    }));

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-100 via-white to-purple-100 dark:from-slate-900 dark:via-purple-950 dark:to-gray-900 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl">
        <header className="flex justify-between items-center mb-10 backdrop-blur-sm bg-white/30 dark:bg-black/30 p-4 rounded-xl shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 text-primary rounded-lg">
                <TrendingUp className="w-8 h-8" />
            </div>
            <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                Attendify
                </h1>
                <p className="text-muted-foreground text-md">Smart attendance tracking.</p>
            </div>
          </div>
          <div>
            {isUserLoading ? (
              <Skeleton className="h-10 w-28 rounded-lg" />
            ) : user ? (
              <div className="flex items-center gap-2 bg-secondary text-secondary-foreground py-2 px-4 rounded-lg">
                <CircleUserRound className="w-5 h-5" />
                <span className="text-sm font-medium">Signed In</span>
              </div>
            ) : (
              <Button onClick={handleSignIn} size="lg">
                <LogIn className="mr-2 h-5 w-5" /> Sign In
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2">
                <AttendanceCalculator />
            </div>

            <div className="lg:col-span-3">
                <Card className="shadow-lg backdrop-blur-sm bg-white/30 dark:bg-black/30">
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
        </div>
      </main>
      <footer className="text-center p-4 mt-8 text-muted-foreground text-sm">
        <p>Built with Next.js and Firebase.</p>
      </footer>
    </div>
  );
}
