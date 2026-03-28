import { getRecords } from '@/app/actions';
import AttendanceCalculator from '@/components/attendance-calculator';
import { RecordsTable } from '@/components/records-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookCopy } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default async function Home() {
  const { records, error } = await getRecords();

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-4xl p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-primary font-headline">
            Attendify
          </h1>
          <p className="text-muted-foreground mt-3 text-lg">
            Your simple and smart attendance tracker.
          </p>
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
              <CardDescription>
                Here are your previously saved attendance records.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error ? (
                 <div className="text-center py-8 text-destructive bg-destructive/10 rounded-md">
                   <p className="font-semibold">Could not load records.</p>
                   <p className="text-sm mt-1">{error}</p>
                 </div>
              ) : (
                <RecordsTable records={records} />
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
